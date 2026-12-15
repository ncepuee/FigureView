using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;

public static class PowerPointPage
{
    private static readonly Guid ShowClass = new Guid("CF4F55F4-8F87-4D47-80BB-5808164BB3F8"); // PowerPoint.Show.12
    private const int CreateReadWriteExclusive = 0x1012; // STGM_CREATE | STGM_READWRITE | STGM_SHARE_EXCLUSIVE
    [DllImport("ole32.dll", PreserveSig=false)]
    private static extern void CreateILockBytesOnHGlobal(IntPtr memory, [MarshalAs(UnmanagedType.Bool)] bool free, [MarshalAs(UnmanagedType.IUnknown)] out object bytes);
    [DllImport("ole32.dll", PreserveSig=false)]
    private static extern void StgCreateDocfileOnILockBytes([MarshalAs(UnmanagedType.IUnknown)] object bytes, int mode, int reserved, out IStorage storage);
    [DllImport("ole32.dll", PreserveSig=false)]
    private static extern void WriteClassStg(IStorage storage, ref Guid clsid);
    [DllImport("ole32.dll", PreserveSig=false)]
    private static extern void CreateBindCtx(int reserved, out IBindCtx context);
    [DllImport("ole32.dll")]
    private static extern void ReleaseStgMedium(ref STGMEDIUM medium);

    // Vtable prefixes only, in the order specified by objidl.h and oleidl.h.
    [ComImport, Guid("0000000B-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IStorage
    {
        void CreateStream([MarshalAs(UnmanagedType.LPWStr)] string name, int mode, int reserved1, int reserved2, out IStream stream);
    }
    [ComImport, Guid("0000010A-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IPersistStorage
    {
        void GetClassID(out Guid clsid);
        [PreserveSig] int IsDirty();
        void InitNew(IStorage storage);
        void Load(IStorage storage);
    }
    [ComImport, Guid("0000011C-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IOleItemContainer
    {
        void ParseDisplayName(IBindCtx ctx, [MarshalAs(UnmanagedType.LPWStr)] string name, out int chars, out IMoniker moniker);
        void EnumObjects(int flags, out IntPtr enumerator);
        void LockContainer([MarshalAs(UnmanagedType.Bool)] bool value);
        void GetObject([MarshalAs(UnmanagedType.LPWStr)] string name, int speed, IBindCtx ctx, ref Guid iid, [MarshalAs(UnmanagedType.IUnknown)] out object item);
    }
    [ComImport, Guid("00000112-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IOleObject
    {
        void SetClientSite(IntPtr site);
        void GetClientSite(out IntPtr site);
        void SetHostNames([MarshalAs(UnmanagedType.LPWStr)] string app, [MarshalAs(UnmanagedType.LPWStr)] string obj);
        void Close(int options);
    }

    private static void Release(object obj)
    {
        if (obj != null && Marshal.IsComObject(obj)) Marshal.ReleaseComObject(obj);
    }

    // Only accept prevalidated, trusted PPTX bytes. slideId is p:sldId/@id, not the position.
    public static byte[] Render(byte[] source, uint slideId)
    {
        if (source == null || source.Length < 1 || source.Length > 128 * 1024 * 1024)
            throw new InvalidDataException("Invalid presentation size.");
        if (slideId < 256 || slideId >= 0x80000000u)
            throw new ArgumentOutOfRangeException("slideId");
        object bytes = null, deck = null, slide = null;
        IStorage storage = null;
        IBindCtx context = null;
        bool loaded = false;
        try
        {
            CreateILockBytesOnHGlobal(IntPtr.Zero, true, out bytes);
            StgCreateDocfileOnILockBytes(bytes, CreateReadWriteExclusive, 0, out storage);
            Guid clsid = ShowClass;
            WriteClassStg(storage, ref clsid);
            IStream stream = null;
            try
            {
                storage.CreateStream("Package", CreateReadWriteExclusive, 0, 0, out stream);
                stream.Write(source, source.Length, IntPtr.Zero);
                stream.Commit(0);
            }
            finally { Release(stream); }
            deck = Activator.CreateInstance(Type.GetTypeFromCLSID(clsid, true));
            ((IPersistStorage)deck).Load(storage);
            loaded = true;
            CreateBindCtx(0, out context);
            Guid iid = typeof(IDataObject).GUID;
            ((IOleItemContainer)deck).GetObject(slideId.ToString(CultureInfo.InvariantCulture), 3, context, ref iid, out slide);
            return Raster((IDataObject)slide);
        }
        finally
        {
            Release(slide);
            Release(context);
            try { if (loaded) ((IOleObject)deck).Close(1); } // OLECLOSE_NOSAVE, only this private embedded object
            finally { Release(deck); Release(storage); Release(bytes); }
        }
    }

    private static byte[] Raster(IDataObject data)
    {
        FORMATETC format = new FORMATETC { cfFormat = 14, dwAspect = DVASPECT.DVASPECT_CONTENT, lindex = -1, tymed = TYMED.TYMED_ENHMF };
        STGMEDIUM medium;
        data.GetData(ref format, out medium);
        try
        {
            if (medium.tymed != TYMED.TYMED_ENHMF || medium.unionmember == IntPtr.Zero)
                throw new InvalidDataException("Missing slide metafile.");
            using (var emf = new Metafile(medium.unionmember, false))
            {
                int w = emf.Width, h = emf.Height;
                if (w < 1 || h < 1) throw new InvalidDataException("Invalid slide dimensions.");
                double factor = 3200.0 / Math.Max(w, h);
                int width = Math.Max(1, (int)Math.Round(w * factor));
                int height = Math.Max(1, (int)Math.Round(h * factor));
                using (var bitmap = new Bitmap(width, height, PixelFormat.Format24bppRgb))
                {
                    using (var g = Graphics.FromImage(bitmap))
                    {
                        g.Clear(Color.White);
                        g.DrawImage(emf, new Rectangle(0, 0, width, height));
                    }
                    using (var png = new MemoryStream())
                    {
                        bitmap.Save(png, ImageFormat.Png);
                        return png.ToArray();
                    }
                }
            }
        }
        finally { ReleaseStgMedium(ref medium); }
    }
}
