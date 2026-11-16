import Phaser from 'phaser';
import {
  ARENA,
  OBJECTIVE_ARROW_PADDING,
  OBJECTIVE_ARROW_SCALE,
  OBJECTIVE_ARROW_SPACING,
  OBJECTIVE_MARKERS,
  UI_FONT_FAMILY,
  UI_SCALE,
} from '../settings/screen';
import type { MapObjects } from '../world/MapObjects';

type ObjectiveIndicator = { body: Phaser.GameObjects.Container; arrow: Phaser.GameObjects.Triangle; label: Phaser.GameObjects.Text };

export class ObjectiveIndicators {
  private readonly objectiveIndicators: ObjectiveIndicator[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    private readonly map: MapObjects) {}

  update(visible: boolean): void {
    this.objectiveIndicators.forEach(indicator => indicator.body.setVisible(false));
    if (!visible) return;
    const targets = [
      ...this.map.coffins.items.map(coffin => ({ body: coffin.body, ...OBJECTIVE_MARKERS.coffin })),
      ...(this.map.station.body ? [{ body: this.map.station.body, ...OBJECTIVE_MARKERS.upgrader }] : []),
      ...this.map.pickups.powerCrystalPickups.map(body => ({ body, ...OBJECTIVE_MARKERS.crystal })),
    ];
    const centerX = (ARENA.left + ARENA.right) / 2;
    const centerY = (ARENA.top + ARENA.bottom) / 2;
    const halfWidth = (ARENA.right - ARENA.left) / 2 - OBJECTIVE_ARROW_PADDING;
    const halfHeight = (ARENA.bottom - ARENA.top) / 2 - OBJECTIVE_ARROW_PADDING;
    let used = 0;
    for (const target of targets) {
      const point = this.scene.cameras.main.matrixCombined.transformPoint(target.body.x, target.body.y);
      point.x /= UI_SCALE; point.y /= UI_SCALE;
      if (point.x >= ARENA.left && point.x <= ARENA.right && point.y >= ARENA.top && point.y <= ARENA.bottom) continue;
      const dx = point.x - centerX; const dy = point.y - centerY;
      const scale = Math.min(halfWidth / Math.abs(dx), halfHeight / Math.abs(dy));
      let x = centerX + dx * scale; let y = centerY + dy * scale;
      const verticalEdge = Math.abs(x - centerX) >= halfWidth - 1;
      const shift = (verticalEdge ? y > centerY : x > centerX) ? -OBJECTIVE_ARROW_SPACING : OBJECTIVE_ARROW_SPACING;
      // Соседние цели получают отдельные метки, даже если лежат в одном направлении.
      for (let i = 0; i < used; i += 1) {
        if (Phaser.Math.Distance.Between(x, y, this.objectiveIndicators[i].body.x, this.objectiveIndicators[i].body.y) >= OBJECTIVE_ARROW_SPACING) continue;
        if (verticalEdge) y = Phaser.Math.Clamp(y + shift, centerY - halfHeight, centerY + halfHeight);
        else x = Phaser.Math.Clamp(x + shift, centerX - halfWidth, centerX + halfWidth);
      }
      if (used === this.objectiveIndicators.length) this.objectiveIndicators.push(this.createObjectiveIndicator());
      const indicator = this.objectiveIndicators[used++];
      indicator.body.setPosition(x, y).setVisible(true);
      indicator.arrow.setFillStyle(target.color).setRotation(Math.atan2(point.y - y, point.x - x));
      indicator.label.setVisible(target.code !== '').setText(target.code).setColor(`#${target.color.toString(16).padStart(6, '0')}`);
    }
  }

  private createObjectiveIndicator(): ObjectiveIndicator {
    const arrow = this.scene.add.triangle(0, 0, 0, 0, 0, 12, 14, 6, 0xffd36a)
      .setStrokeStyle(1, 0x15271e).setScale(OBJECTIVE_ARROW_SCALE);
    const label = this.scene.add.text(0, 21, '', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '10px',
      fontStyle: 'bold', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.scene.add.container(0, 0, [arrow, label]).setDepth(7.5).setVisible(false).addToDisplayList(this.ui);
    return { body, arrow, label };
  }
}
