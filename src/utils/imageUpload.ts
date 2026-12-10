export async function readSafeCompressedImage(file: File, maxDim = 1280): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  if (dataUrl.length <= 500_000 && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(dataUrl)) {
    return dataUrl;
  }

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Image compression unavailable.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const compressed = canvas.toDataURL('image/jpeg', 0.82);
      if (compressed.length > 680_000) {
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      } else {
        resolve(compressed);
      }
    };
    img.onerror = () => reject(new Error('Unsupported image format. Please choose PNG or JPEG.'));
    img.src = dataUrl;
  });
}
