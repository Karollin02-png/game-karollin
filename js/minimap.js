export class HotelMinimap {
  constructor(canvas, world, player, gameplay) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = world;
    this.player = player;
    this.gameplay = gameplay;
  }

  _toMap(x, z) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const nx = (x + 21) / 55;
    const nz = (z + 16) / 40;
    return { x: nx * w, y: nz * h };
  }

  _getFloorFromY(y) {
    if (y >= 18.2) return 5;
    if (y >= 13.2) return 4;
    if (y >= 8.2) return 3;
    if (y >= 3.2) return 2;
    return 1;
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const floor = this.player.getCurrentFloor();

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0c101b';
    ctx.fillRect(0, 0, w, h);

    // Building footprint X[-18..18], Z[-14..14]
    const bTL = this._toMap(-18, -14);
    const bBR = this._toMap(18, 14);
    const floorColors = { 1: '#1e2436', 2: '#291b24', 3: '#16243b', 4: '#281936', 5: '#1e2c36' };
    ctx.fillStyle = floorColors[floor] || '#1e2436';
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(bTL.x, bTL.y, bBR.x - bTL.x, bBR.y - bTL.y);
    ctx.strokeRect(bTL.x, bTL.y, bBR.x - bTL.x, bBR.y - bTL.y);

    if (floor === 1) {
      const pTL = this._toMap(18, -10);
      const pBR = this._toMap(31, 10);
      ctx.fillStyle = '#252b38';
      ctx.fillRect(pTL.x, pTL.y, pBR.x - pTL.x, pBR.y - pTL.y);
      const wTL = this._toMap(21, -6);
      const wBR = this._toMap(28, 6);
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(wTL.x, wTL.y, wBR.x - wTL.x, wBR.y - wTL.y);

      const rTL = this._toMap(-4, -7.2);
      const rBR = this._toMap(4, -5.6);
      ctx.fillStyle = '#d4a147';
      ctx.fillRect(rTL.x, rTL.y, rBR.x - rTL.x, rBR.y - rTL.y);

      const cTL = this._toMap(-15.6, -3.5);
      const cBR = this._toMap(-13.8, 4.5);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(cTL.x, cTL.y, cBR.x - cTL.x, cBR.y - cTL.y);

      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RESEPSIONIS', this._toMap(0, -8.5).x, this._toMap(0, -8.5).y);
      ctx.fillText('CAFÉ', this._toMap(-12, 0.5).x, this._toMap(-12, 0.5).y);
      ctx.fillText('POOL', this._toMap(24.5, 0.5).x, this._toMap(24.5, 0.5).y);
    }

    // Central Atrium cutout on Floors 2 & 3
    if (floor === 2 || floor === 3) {
      const aTL = this._toMap(-4.2, -2.0);
      const aBR = this._toMap(4.2, 4.5);
      ctx.fillStyle = '#0a0d16';
      ctx.strokeStyle = 'rgba(230, 190, 108, 0.45)';
      ctx.fillRect(aTL.x, aTL.y, aBR.x - aTL.x, aBR.y - aTL.y);
      ctx.strokeRect(aTL.x, aTL.y, aBR.x - aTL.x, aBR.y - aTL.y);
    }

    // VIP Lounge label on Floor 4
    if (floor === 4) {
      ctx.fillStyle = 'rgba(255,224,138,0.65)';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      const l = this._toMap(0, 1.0);
      ctx.fillText('VIP LOUNGE', l.x, l.y);
    }

    // Sky Lounge label on Floor 5
    if (floor === 5) {
      ctx.fillStyle = 'rgba(255,224,138,0.65)';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      const l = this._toMap(9.5, 2.0);
      ctx.fillText('SKY LOUNGE', l.x, l.y);
    }

    // Draw Rooms on current floor
    const statusColors = {
      READY: 'rgba(74, 222, 128, 0.35)',
      OCCUPIED: 'rgba(96, 165, 250, 0.35)',
      SERVICE: 'rgba(251, 191, 36, 0.58)',
      DIRTY: 'rgba(248, 113, 113, 0.55)',
      LOCKED: 'rgba(148, 163, 184, 0.2)',
    };
    for (const r of this.world.rooms) {
      if (r.floor !== floor) continue;
      const tl = this._toMap(r.minX, r.minZ);
      const br = this._toMap(r.maxX, r.maxZ);
      ctx.fillStyle = statusColors[r.status] || statusColors.READY;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(r.number), (tl.x + br.x) / 2, (tl.y + br.y) / 2 + 3);
    }

    // Elevator marker
    const ePos = this._toMap(8.0, -12.0);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(ePos.x - 5, ePos.y - 5, 10, 10);

    // Stairs markers on matching floors (spaced Z: -11.8..-3.8)
    if (floor === 1 || floor === 2 || floor === 3 || floor === 4) {
      const sEast = this._toMap(14.0, -7.8);
      ctx.strokeStyle = '#e6be6c';
      ctx.strokeRect(sEast.x - 5, sEast.y - 9, 10, 18);
    }
    if (floor === 2 || floor === 3 || floor === 4 || floor === 5) {
      const sWest = this._toMap(-14.0, -7.8);
      ctx.strokeStyle = '#e6be6c';
      ctx.strokeRect(sWest.x - 5, sWest.y - 9, 10, 18);
    }

    // Recruited AI Staff on current floor (bright violet square)
    for (const st of this.gameplay.staffList) {
      if (this._getFloorFromY(st.pos.y) !== floor) continue;
      const sp = this._toMap(st.pos.x, st.pos.z);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(sp.x - 3.5, sp.y - 3.5, 7, 7);
    }

    // Guests on current floor
    for (const g of this.gameplay.guests) {
      if (this._getFloorFromY(g.pos.y) !== floor) continue;
      const gp = this._toMap(g.pos.x, g.pos.z);
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = g.state === 'WAITING_CHECKIN' ? '#fbbf24' : '#f472b6';
      ctx.fill();
    }

    // Player position & 360° camera view cone
    const pp = this._toMap(this.player.position.x, this.player.position.z);
    const fwdX = -Math.sin(this.player.yaw);
    const fwdZ = -Math.cos(this.player.yaw);
    const lookAngle = Math.atan2(fwdZ, fwdX);

    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.arc(pp.x, pp.y, 18, lookAngle - 0.5, lookAngle + 0.5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
