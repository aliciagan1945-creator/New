# Fetches the free tools the library needs into library/build (Embree, Open Image Denoise, Montserrat font). Sourced by the build scripts.
B="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/build"; mkdir -p "$B/embree" "$B/oidn"
[ -d "$B/embree/include" ] || curl -fsSL https://github.com/RenderKit/embree/releases/download/v4.3.3/embree-4.3.3.x86_64.linux.tar.gz | tar xz -C "$B/embree"
[ -d "$B/oidn/include" ] || curl -fsSL https://github.com/RenderKit/oidn/releases/download/v2.3.0/oidn-2.3.0.x86_64.linux.tar.gz | tar xz --strip-components=1 -C "$B/oidn"
[ -f "$B/mont.ttf" ] || curl -fsSL https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-ExtraBold.ttf -o "$B/mont.ttf"
CXX3D() { g++ -O3 -march=native -ffast-math -fno-finite-math-only -std=c++20 -fopenmp -I"$(dirname "$B")/.." -I"$B/embree/include" -I"$B/oidn/include" "$1" -o "$2" -L"$B/embree/lib" -L"$B/oidn/lib" -lembree4 -lOpenImageDenoise -ltbb -Wl,-rpath,"$B/embree/lib:$B/oidn/lib" -Wl,--disable-new-dtags -pthread; }
