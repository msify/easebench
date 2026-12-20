# Easebench

Compare a custom easing curve with linear motion, frame by frame. Drag either orange handle or enter exact coordinates, then copy the transition into your stylesheet.

[**Open Easebench**](https://msify.github.io/easebench/) · [Download for offline use](https://github.com/msify/easebench/archive/refs/heads/main.zip)

[![Easebench showing an editable Bézier curve, two progress markers and the resulting CSS](preview.png)](https://msify.github.io/easebench/)

## Try it

Choose **Overshoot**, press **Play** and watch the blue marker pass its destination before settling. Drag the timeline to inspect a point in the motion. The timing function works with other CSS properties too.

```css
.tile {
  transition: transform 800ms cubic-bezier(0.18, 0.86, 0.36, 1);
}

.tile:hover {
  transform: translateY(-8px);
}

@media (prefers-reduced-motion: reduce) {
  .tile { transition: none; }
}
```

## How it works

The horizontal axis measures time and the vertical axis measures progress. For each frame, [ease.js](ease.js) finds the curve parameter that matches elapsed time by binary search, then evaluates its vertical coordinate. Both markers share one clock.

The editor supports X values from 0 to 1 and Y values from −0.2 to 1.2. Use the numeric fields to adjust either handle with the keyboard.

For offline use, extract the download and open `index.html`. All calculations run in the browser.

Built by [MSIFY Studios](https://github.com/msify).
