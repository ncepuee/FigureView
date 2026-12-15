using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.IO.Pipes;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Windows.Forms;
using System.Xml;

// Standalone, foreground companion. Never receive a pathname or a document from a note.
internal static partial class PreviewHost
{
    private static readonly byte[] Key = new byte[16];
    private static readonly List<Selection> Files = new List<Selection>();
    private const int Limit = 128 * 1024 * 1024;

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct FindData
    {
        public uint Attributes;
        public System.Runtime.InteropServices.ComTypes.FILETIME Created, Accessed, Written;
        public uint High, Low, Tag, Unused;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string Name;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 14)] public string Alternate;
    }
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode)]
    private static extern IntPtr FindFirstFile(string path, out FindData data);
    [DllImport("kernel32.dll")]
    private static extern bool FindClose(IntPtr handle);

    // A local cloud-sync file may have a reparse tag. Reject placeholders,
    // directory junctions and symbolic links without reading the file content.
    private static bool Resident(string path)
    {
        var root = Path.GetPathRoot(path);
        for (var current = path; current != root; current = Path.GetDirectoryName(current))
        {
            if (String.IsNullOrEmpty(current)) return false;
            FindData entry;
            var handle = FindFirstFile(current, out entry);
            if (handle == new IntPtr(-1)) return false;
            FindClose(handle);
            if (current == path && (entry.Attributes & (0x1000 | 0x40000 | 0x400000)) != 0) return false;
            if ((entry.Attributes & 0x400) != 0 && (entry.Tag & 0xffff0fff) != 0x9000001a) return false;
        }
        return true;
    }

    private static string Hex(byte[] bytes) { return BitConverter.ToString(bytes).Replace("-", "").ToLowerInvariant(); }
    private static byte[] Hash(byte[] bytes) { using (var sha = SHA256.Create()) return sha.ComputeHash(bytes); }
    private static byte[] Mac(byte[] bytes) { using (var h = new HMACSHA256(Key)) return h.ComputeHash(bytes); }
    private static bool Same(byte[] first, byte[] second)
    {
        if (first.Length != second.Length) return false;
        int diff = 0;
        for (int i = 0; i < first.Length; i++) diff |= first[i] ^ second[i];
        return diff == 0;
    }

    // These checks reduce accidental activation. Only select documents you trust.
    private static void CheckPackage(Stream input, bool slides)
    {
        using (var zip = new ZipArchive(input, ZipArchiveMode.Read, true))
        {
            if (zip.Entries.Count > 30000 ||
                zip.GetEntry(slides ? "ppt/presentation.xml" : "visio/document.xml") == null ||
                zip.GetEntry("[Content_Types].xml") == null) throw new InvalidDataException();
            var members = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            long total = 0;
            foreach (var entry in zip.Entries)
            {
                string name = entry.FullName.ToLowerInvariant();
                if (!members.Add(name) || name.StartsWith("/") || name.Contains(":") ||
                    name.Contains("vbaproject") || name.Contains("activex/") || name.Contains("externallinks/") ||
                    name.Contains("\\") || name.Contains("../") || entry.Length > 128L * 1024 * 1024 ||
                    (total += entry.Length) > 512L * 1024 * 1024) throw new InvalidDataException();
                if (!name.EndsWith(".rels") && name != "[content_types].xml") continue;
                var options = new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit,
                    XmlResolver = null, MaxCharactersInDocument = 4 * 1024 * 1024 };
                using (var part = entry.Open())
                using (var reader = XmlReader.Create(part, options))
                {
                    while (reader.Read())
                    {
                        if (reader.NodeType != XmlNodeType.Element) continue;
                        string type = ((reader.GetAttribute("ContentType") ?? "") + " " +
                            (reader.GetAttribute("Type") ?? "")).ToLowerInvariant();
                        string target = Uri.UnescapeDataString(reader.GetAttribute("Target") ?? "").Trim();
                        if (type.Contains("macroenabled") || type.Contains("vba") || type.Contains("activex") ||
                            target.Contains(":") || target.Contains("\\") || target.StartsWith("//") ||
                            String.Equals(reader.GetAttribute("TargetMode"), "External", StringComparison.OrdinalIgnoreCase))
                            throw new InvalidDataException();
                    }
                }
            }
        }
        input.Position = 0;
    }

    private sealed class Selection
    {
        public readonly string Path;
        public readonly byte Kind;
        private long size = -1, stamp;
        private byte[] token;
        public Selection(string file, byte kind) { Path = file; Kind = kind; }

        public byte[] Page(byte[] requested, uint id)
        {
            var info = new FileInfo(Path);
            if (!info.Exists || info.Length <= 0 || info.Length > Limit) return null;
            if (info.Length == size && info.LastWriteTimeUtc.Ticks == stamp && !Same(token, requested)) return null;
            if (!Resident(Path)) return null;
            // Hold a read lock during validation and rendering. Busy files fall back to built-in.
            using (var stream = new FileStream(Path, FileMode.Open, FileAccess.Read, FileShare.Read))
            {
                if (stream.Length < 1 || stream.Length > Limit) return null;
                using (var sha = SHA256.Create()) token = Mac(sha.ComputeHash(stream));
                size = stream.Length;
                stamp = info.LastWriteTimeUtc.Ticks;
                if (!Same(token, requested)) return null;
                stream.Position = 0;
                CheckPackage(stream, Kind == 1);
                if (Kind == 2) return VisioPage.Render(Path, id);
                var source = new byte[(int)stream.Length];
                using (var r = new BinaryReader(stream)) {
                    int offset = 0;
                    while (offset < source.Length) {
                        int n = r.Read(source, offset, source.Length - offset);
                        if (n == 0) throw new EndOfStreamException();
                        offset += n;
                    }
                }
                return PowerPointPage.Render(source, id);
            }
        }
    }

    private static byte[] Render(byte[] request)
    {
        var kind = request[4];
        if (kind != 1 && kind != 2) return new byte[0];
        uint id = BitConverter.ToUInt32(request, 5);
        if (id > Int32.MaxValue || (kind == 1 && id < 256)) return new byte[0];
        var token = request.Skip(9).Take(32).ToArray();
        foreach (var file in Files)
        {
            if (file.Kind != kind) continue;
            try {
                byte[] image = file.Page(token, id);
                if (image != null && image.Length <= 48 * 1024 * 1024) return image;
            }
            catch (Exception ex) { Console.Error.WriteLine("Skipped an unavailable or unsupported page ({0}).", ex.GetType().Name); }
        }
        return new byte[0];
    }

    private static void Answer(Stream pipe)
    {
        var request = new byte[89];
        int offset = 0;
        while (offset < request.Length)
        {
            var task = pipe.ReadAsync(request, offset, request.Length - offset);
            if (!task.Wait(2500) || task.Result == 0) return;
            offset += task.Result;
        }
        if (Encoding.ASCII.GetString(request, 0, 4) != "FVM1" ||
            !Same(Mac(request.Take(57).ToArray()), request.Skip(57).ToArray())) return;
        var image = Render(request);
        using (var mac = new HMACSHA256(Key))
        {
            mac.TransformBlock(request, 0, request.Length, null, 0);
            mac.TransformFinalBlock(image, 0, image.Length);
            byte[] header = BitConverter.GetBytes(image.Length).Concat(mac.Hash).ToArray();
            if (!pipe.WriteAsync(header, 0, header.Length).Wait(3000)) return;
            if (image.Length > 0 && !pipe.WriteAsync(image, 0, image.Length).Wait(5000)) return;
            // Disconnect discards unread bytes. Give the receiver time to consume the
            // frame and close its end without an unbounded WaitForPipeDrain.
            pipe.ReadAsync(new byte[1], 0, 1).Wait(3000);
        }
    }

    private static void Serve()
    {
        var acl = new PipeSecurity();
        acl.SetAccessRuleProtection(true, false);
        acl.AddAccessRule(new PipeAccessRule(new SecurityIdentifier(WellKnownSidType.NetworkSid, null),
            PipeAccessRights.FullControl, AccessControlType.Deny));
        acl.AddAccessRule(new PipeAccessRule(WindowsIdentity.GetCurrent().User,
            PipeAccessRights.FullControl, AccessControlType.Allow));
        using (var rng = RandomNumberGenerator.Create()) rng.GetBytes(Key);
        string name = "figureview-" + Hex(Hash(Key)).Substring(0, 32);
        using (var server = new NamedPipeServerStream(name, PipeDirection.InOut, 1, PipeTransmissionMode.Byte,
            PipeOptions.Asynchronous, 4096, 65536, acl))
        {
            Console.WriteLine("In Figure View, run Connect Office previews. Enter this private session code.");
            Console.WriteLine(Hex(Key));
            Console.WriteLine("Leave this window open. Press Ctrl+C to stop.");
            while (true)
            {
                try { server.WaitForConnection(); Answer(server); }
                catch (IOException) { }
                catch (AggregateException) { }
                finally { try { server.Disconnect(); } catch (InvalidOperationException) { } catch (IOException) { } }
            }
        }
    }

    [STAThread]
    private static int Main(string[] paths)
    {
        bool slides = Type.GetTypeFromProgID("PowerPoint.Application") != null &&
                      Type.GetTypeFromProgID("PowerPoint.Show.12") != null;
        bool visio = Type.GetTypeFromProgID("Visio.InvisibleApp") != null;
        Console.WriteLine("Detected Office apps: Visio={0}, PowerPoint={1}", visio, slides);
        if (!slides && !visio) { Console.Error.WriteLine("Use the built-in preview on this computer."); return 1; }
        if (paths.Length == 0)
        {
            using (var dialog = new OpenFileDialog { Multiselect = true, RestoreDirectory = true,
                Title = "Figure View - select trusted local files for this session",
                Filter = "Office documents|*.vsdx;*.pptx" })
            {
                if (dialog.ShowDialog() != DialogResult.OK) return 0;
                paths = dialog.FileNames;
            }
        }
        foreach (var path in paths.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            string full = Path.GetFullPath(path);
            if (full.StartsWith(@"\\") || full.IndexOf(':', 2) >= 0 ||
                new DriveInfo(Path.GetPathRoot(full)).DriveType != DriveType.Fixed ||
                Path.GetFileName(full).StartsWith("~$") || !File.Exists(full)) continue;
            var ext = Path.GetExtension(full).ToLowerInvariant();
            if (ext == ".vsdx" && visio) Files.Add(new Selection(full, 2));
            if (ext == ".pptx" && slides) Files.Add(new Selection(full, 1));
        }
        if (Files.Count == 0) { Console.Error.WriteLine("No supported selection."); return 1; }
        Console.WriteLine("Selected documents: {0}", Files.Count);
        Serve();
        return 0;
    }
}
