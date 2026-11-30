FROM drogonframework/drogon:latest

RUN apt-get update && apt-get install -y --no-install-recommends \
        cmake build-essential libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

CMD ["sh", "-c", "cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build -j$(nproc) && exec ./build/drogon"]