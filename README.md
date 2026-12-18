# Cờ tướng: học và luyện

Ứng dụng web cài được lên điện thoại (PWA) để chơi và luyện cờ tướng:

- Chơi với máy (Pikafish, máy cờ tướng mã nguồn mở mạnh nhất), 5 mức sức mạnh, có nhận xét từng nước và gợi ý kèm diễn biến.
- Bàn phân tích: đi quân cho cả hai bên, máy phân tích liên tục.
- Cách đi từng quân, các khai cuộc phổ biến, bài tập chiếu hết.
- Chơi được khi không có mạng sau lần mở đầu tiên (lần đầu tải mạng nơ-ron khoảng 48 MB).

## Cài lên điện thoại

- iPhone: mở link bằng Safari → nút Chia sẻ → "Thêm vào MH chính".
- Android: mở link bằng Chrome → menu ⋮ → "Cài đặt ứng dụng".

## Máy cờ và giấy phép

Máy cờ là [Pikafish](https://github.com/official-pikafish/Pikafish) (GPL-3.0), dựng sang WebAssembly
từ commit `f1b2208` với bản vá nhỏ `pikafish-wasm.patch` (nhận lệnh UCI từ JavaScript qua hàm `wasm_post`).
Mạng nơ-ron `pikafish.nnue` lấy từ <https://github.com/official-pikafish/Networks/releases> (bản `master-net`).

Cách dựng lại (Emscripten 7.0.5):

```
git clone https://github.com/official-pikafish/Pikafish && cd Pikafish && git checkout f1b2208
git apply /đường/dẫn/pikafish-wasm.patch && cd src
make -j8 build ARCH=wasm32 COMP=gcc CXX=em++ EXTRALDFLAGS="-sPROXY_TO_PTHREAD -sMODULARIZE \
  -sEXPORT_NAME=Pikafish -sENVIRONMENT=web,worker -sFORCE_FILESYSTEM -sEXPORTED_FUNCTIONS=_main,_wasm_post \
  -sEXPORTED_RUNTIME_METHODS=FS,ccall,cwrap -sPTHREAD_POOL_SIZE=4 -sINITIAL_MEMORY=256MB -sMAXIMUM_MEMORY=2GB -sEXIT_RUNTIME=0"
```

Máy cờ cần trang được "cách ly" (COOP/COEP); trên GitHub Pages việc này do `sw.js` đảm nhận.
Khi không chạy được Pikafish, ứng dụng dùng máy dự phòng viết bằng JavaScript (`ai-worker.js`).

Toàn bộ ứng dụng này phát hành theo GPL-3.0 (xem `LICENSE`).
