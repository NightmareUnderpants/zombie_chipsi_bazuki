import type Phaser from 'phaser';

// Отсекаем только рисунок. Таймеры, столкновения и притяжение работают за экраном.
export function updateVisibility(body: Phaser.GameObjects.Container, margin: number): void {
  const view = body.scene.cameras.main.worldView;
  const visible = body.x >= view.left - margin && body.x <= view.right + margin
    && body.y >= view.top - margin && body.y <= view.bottom + margin;
  if (body.visible !== visible) body.setVisible(visible);
}
