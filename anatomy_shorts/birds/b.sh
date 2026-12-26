g++ -O3 -march=native -ffast-math -std=c++17 -pthread -Idl shots.cpp -o film 2>&1 | grep -E "error" | head -20
