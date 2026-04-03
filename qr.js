

async function generateContactQR() {
  const canvas = document.getElementById('qrCanvas');
  if (!canvas) return;

  try {
    await qrcode.toCanvas(canvas, 'https://wa.me/21693233037', {
      width: 200,
      margin: 2,
      color: {
        dark: '#070e1a', // var(--bg-primary)
        light: '#ffffff'
      }
    });
  } catch (err) {
    console.error('Error generating QR code', err);
  }
}
