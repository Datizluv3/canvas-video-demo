const video = document.getElementById('myVideo');
const canvas = document.getElementById('myCanvas');
// Thêm thuộc tính willReadFrequently để tối ưu hóa hiệu năng khi đọc/ghi pixel liên tục
const ctx = canvas.getContext('2d', { willReadFrequently: true });

// Ma trận chập (Convolution Kernel) Laplacian 3x3 dùng để dò đường biên
const edgeKernel = [
    -1, -1, -1,
    -1,  8, -1,
    -1, -1, -1
];

video.addEventListener('play', () => {
    function drawFrame() {
        // Dừng vẽ nếu video bị pause hoặc đã kết thúc
        if (video.paused || video.ended) return;

        // 1. Vẽ frame gốc của video lên canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // 2. Trích xuất mảng dữ liệu pixel (RGBA) từ canvas
        let frameData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let data = frameData.data;
        let width = canvas.width;
        let height = canvas.height;

        // Tạo mảng tạm để chứa kết quả tính toán (tránh ghi đè làm sai lệch giá trị pixel lân cận)
        let outputData = new Uint8ClampedArray(data.length);

        // 3. Xử lý thuật toán Edge Detection (duyệt qua từng pixel)
        // Bỏ qua các pixel ở sát 4 cạnh viền ngoài cùng của khung hình để tránh lỗi tràn mảng (out of bounds)
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                let rSum = 0, gSum = 0, bSum = 0;

                // Áp dụng ma trận chập 3x3
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        // Tính toán vị trí index của pixel lân cận trong mảng 1 chiều
                        let pixelIndex = ((y + ky) * width + (x + kx)) * 4;
                        let weight = edgeKernel[(ky + 1) * 3 + (kx + 1)];

                        rSum += data[pixelIndex] * weight;
                        gSum += data[pixelIndex + 1] * weight;
                        bSum += data[pixelIndex + 2] * weight;
                    }
                }

                // Vị trí của pixel hiện tại trong mảng
                let outputIndex = (y * width + x) * 4;
                
                // Dùng trị tuyệt đối để lấy độ nét của đường biên (dù âm hay dương)
                outputData[outputIndex]     = Math.abs(rSum); // Kênh Red (Đỏ)
                outputData[outputIndex + 1] = Math.abs(gSum); // Kênh Green (Xanh lá)
                outputData[outputIndex + 2] = Math.abs(bSum); // Kênh Blue (Xanh dương)
                outputData[outputIndex + 3] = 255;            // Kênh Alpha (Độ đục: 100%)
            }
        }

        // 4. Ghi đè dữ liệu biên cạnh vừa tính được lên mảng pixel gốc
        for (let i = 0; i < data.length; i++) {
            // Giữ nguyên kênh Alpha, chỉ cập nhật RGB
            if (i % 4 !== 3) {
                data[i] = outputData[i];
            }
        }

        // 5. Cập nhật mảng pixel mới ra ngoài Canvas để hiển thị
        ctx.putImageData(frameData, 0, 0);

        // Gọi đệ quy requestAnimationFrame để vòng lặp liên tục xử lý frame tiếp theo đồng bộ với video
        requestAnimationFrame(drawFrame);
    }

    // Khởi động vòng lặp ngay khi video bắt đầu play
    requestAnimationFrame(drawFrame);
});