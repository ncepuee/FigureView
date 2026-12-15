using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;

public static class VisioPage
{
    [DllImport("ole32.dll")]
    private static extern void ReleaseStgMedium(ref STGMEDIUM medium);

    private static void Release(object obj)
    {
        if (obj != null && Marshal.IsComObject(obj)) Marshal.ReleaseComObject(obj);
    }

    // Call from an STA thread, for a selected, already validated local VSDX only.
    public static byte[] Render(string path, uint pageId)
    {
        if (pageId > int.MaxValue) throw new ArgumentOutOfRangeException("pageId");
        const short Flags = 2 | 8 | 64 | 128 | 256; // Read-only, no MRU, hidden, no macros or workspace.
        dynamic engine = Activator.CreateInstance(Type.GetTypeFromProgID("Visio.InvisibleApp", true));
        dynamic docs = null, doc = null, pages = null, page = null;
        try
        {
            engine.EventsEnabled = (short)0;
            engine.AlertResponse = (short)2;
            docs = engine.Documents;
            doc = docs.OpenEx(path, Flags);
            pages = doc.Pages;
            page = pages.ItemFromID[(int)pageId];
            if ((uint)page.ID != pageId) throw new InvalidDataException("Page ID mismatch.");
            return ToPng((IDataObject)(object)page);
        }
        finally
        {
            try
            {
                Release((object)page);
                Release((object)pages);
                if (doc != null) doc.Close();
            }
            finally
            {
                Release((object)doc);
                Release((object)docs);
                try { engine.Quit(); }
                finally { Release((object)engine); }
            }
        }
    }

    // Ask the page directly for the enhanced metafile, bypassing the system clipboard.
    private static byte[] ToPng(IDataObject source)
    {
        var format = new FORMATETC {
            cfFormat = 14, dwAspect = DVASPECT.DVASPECT_CONTENT,
            lindex = -1, ptd = IntPtr.Zero, tymed = TYMED.TYMED_ENHMF
        };
        STGMEDIUM medium;
        source.GetData(ref format, out medium);
        try
        {
            if (medium.tymed != TYMED.TYMED_ENHMF || medium.unionmember == IntPtr.Zero)
                throw new InvalidDataException("Visio did not return an enhanced metafile.");
            using (var image = new Metafile(medium.unionmember, false))
            {
                int w = image.Width, h = image.Height;
                if (w <= 0 || h <= 0) throw new InvalidDataException("Empty Visio drawing.");
                double scale = Math.Min(4.0, 4096.0 / Math.Max(w, h));
                int width = Math.Max(1, (int)Math.Round(w * scale));
                int height = Math.Max(1, (int)Math.Round(h * scale));
                using (var bitmap = new Bitmap(width, height, PixelFormat.Format24bppRgb))
                using (var buffer = new MemoryStream())
                {
                    using (var g = Graphics.FromImage(bitmap))
                    {
                        g.Clear(Color.White);
                        g.SmoothingMode = SmoothingMode.AntiAlias;
                        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                        g.DrawImage(image, new Rectangle(0, 0, width, height));
                    }
                    bitmap.Save(buffer, ImageFormat.Png);
                    return buffer.ToArray();
                }
            }
        }
        finally { ReleaseStgMedium(ref medium); }
    }
}