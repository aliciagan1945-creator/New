// Tall reeds for the waterline, three variants (0-2).
#pragma once
#include "grass_tuft.hpp"
namespace lake{
inline Mesh reeds(int i){return tuft(70+i,44,.75f,.22f,hex(0x5f8f2c),hex(0xa3c04a));}
}
