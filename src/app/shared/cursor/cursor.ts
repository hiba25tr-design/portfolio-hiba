import {
  AfterViewInit,
  Component,
  HostListener,
  OnDestroy
} from '@angular/core';

@Component({
  selector: 'app-cursor',
  standalone: true,
  templateUrl: './cursor.html',
  styleUrl: './cursor.scss'
})
export class Cursor implements AfterViewInit, OnDestroy {
  isHoveringClickable = false;
  isOnDarkZone = false;

  private mouseX = window.innerWidth / 2;
  private mouseY = window.innerHeight / 2;

  private dotX = this.mouseX;
  private dotY = this.mouseY;

  private ringX = this.mouseX;
  private ringY = this.mouseY;

  private animationFrameId = 0;

  ngAfterViewInit(): void {
    this.animate();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationFrameId);
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;

    const target = event.target as HTMLElement | null;
    this.isHoveringClickable = this.isClickable(target);
    this.isOnDarkZone = this.checkDarkZone(event.clientX, event.clientY);
  }

  @HostListener('document:mousedown')
  onMouseDown(): void {
    this.isHoveringClickable = true;
  }

  @HostListener('document:mouseup', ['$event'])
  onMouseUp(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    this.isHoveringClickable = this.isClickable(target);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isOnDarkZone = this.checkDarkZone(this.mouseX, this.mouseY);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isOnDarkZone = this.checkDarkZone(this.mouseX, this.mouseY);
  }

  private animate = (): void => {
    this.dotX += (this.mouseX - this.dotX) * 0.35;
    this.dotY += (this.mouseY - this.dotY) * 0.35;

    this.ringX += (this.mouseX - this.ringX) * 0.15;
    this.ringY += (this.mouseY - this.ringY) * 0.15;

    const dot = document.querySelector('.cursor-dot') as HTMLElement | null;
    const ring = document.querySelector('.cursor-ring') as HTMLElement | null;

    if (dot) {
      dot.style.transform = `translate(${this.dotX}px, ${this.dotY}px) translate(-50%, -50%)`;
    }

    if (ring) {
      ring.style.transform = `translate(${this.ringX}px, ${this.ringY}px) translate(-50%, -50%)`;
    }

    this.animationFrameId = requestAnimationFrame(this.animate);
  };

  private isClickable(target: HTMLElement | null): boolean {
    if (!target) return false;

    return !!target.closest(
      'a, button, input, textarea, select, label, summary, [role="button"], .clickable'
    );
  }

  private checkDarkZone(x: number, y: number): boolean {
    const darkZones = document.querySelectorAll('.dark-cursor-zone');

    for (const zone of Array.from(darkZones)) {
      const rect = (zone as HTMLElement).getBoundingClientRect();

      const isInside =
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom;

      if (isInside) {
        return true;
      }
    }

    return false;
  }
}