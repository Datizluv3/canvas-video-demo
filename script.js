const video = document.getElementById('myVideo');
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

video.addEventListener('play', () => {
    // Hàm này sẽ chạy liên tục mỗi khi có frame mới
    function drawFrame() {
        // Dừng vẽ nếu video bị pause hoặc kết thúc
        if (video.paused || video.ended) {
            return;
        }

        // Vẽ frame hiện tại của video lên canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // -------------------------------------------------------------
        // NẾU YÊU CẦU LÀ TÌM ĐƯỜNG BIÊN (EDGE DETECTION):
        // Bạn có thể lấy pixel data ra và xử lý ma trận ảnh ở đây
        // 
        // let frameData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        // let pixels = frameData.data;
        // 
        // ... (Viết logic nhân ma trận Sobel/Laplace hoặc lọc xám tại đây) ...
        // 
        // ctx.putImageData(frameData, 0, 0);
        // -------------------------------------------------------------

        // Gọi lại chính nó cho frame tiếp theo
        requestAnimationFrame(drawFrame);
    }
    
    // Khởi động vòng lặp
    requestAnimationFrame(drawFrame);
});