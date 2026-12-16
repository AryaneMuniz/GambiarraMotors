// STUB (dono: consertos) — substituir pelos 6 minigames em 3D.
export async function runMinigame(faultId, { container }) {
  return new Promise((res) => {
    const b = document.createElement('button'); b.textContent = 'Consertar (' + faultId + ')';
    b.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 24px system-ui;padding:16px 24px';
    b.onclick = () => res({ quality: 1, cancelled: false }); container.append(b);
  });
}
