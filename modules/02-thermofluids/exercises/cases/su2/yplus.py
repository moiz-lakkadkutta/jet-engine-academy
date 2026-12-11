"""Read Y_Plus and skin friction along the wall from an SU2 ParaView file (.vtu, raw appended).

    python3 yplus.py flow_rans.vtu

The restart CSV holds only the solved variables; Y_Plus and Skin_Friction_Coefficient
are written to the .vtu when VOLUME_OUTPUT includes PRIMITIVE. This reader needs only NumPy.
"""
import re, sys
import numpy as np

def read_vtu(path):
    b = open(path, 'rb').read()
    i = b.index(b'<AppendedData'); s = b.index(b'_', i) + 1
    hdr = b[:i].decode('latin1')
    hsize = 8 if 'header_type="UInt64"' in hdr else 4
    htype = np.uint64 if hsize == 8 else np.uint32
    out = {}
    for m in re.finditer(r'<DataArray type="(\w+)" Name="(\w*)" NumberOfComponents=\s*"(\d+)" offset="(\d+)"', hdr):
        t, n, c, o = m.groups(); o = int(o)
        nb = int(np.frombuffer(b[s + o:s + o + hsize], htype)[0])
        dt = {'Float32': np.float32, 'Float64': np.float64, 'Int32': np.int32, 'Int64': np.int64, 'UInt8': np.uint8}[t]
        out[n or 'points'] = np.frombuffer(b[s + o + hsize:s + o + hsize + nb], dt).reshape(-1, int(c))
    return out

if __name__ == '__main__':
    d = read_vtu(sys.argv[1] if len(sys.argv) > 1 else 'flow_rans.vtu')
    yp = d['Y_Plus'][:, 0]; cf = d['Skin_Friction_Coefficient'][:, 0]
    wall = yp > 0                       # Y_Plus is zero away from the no-slip wall
    x = d['points'][wall, 0]; o = np.argsort(x)
    x, yp, cf = x[o], yp[wall][o], cf[wall][o]
    print(f'{wall.sum()} wall nodes; y+ max {yp.max():.2f} at x = {x[yp.argmax()]:.2f}, mean {yp.mean():.2f}')
    sep = x[cf < 0]
    print('reversed wall shear (separated) from x =', f'{sep.min():.2f}' if len(sep) else 'nowhere')
    for xv in np.linspace(x.min(), x.max(), 11):
        k = np.argmin(abs(x - xv)); print(f'  x {x[k]:5.2f}   y+ {yp[k]:5.2f}   Cf {cf[k]:+.5f}')
