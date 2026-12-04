import type { ListColor } from "../types";
import { getListColorHex, getListColorHue, hueToListColor } from "../utils/listColors";

interface ListColorSliderProps {
  id: string;
  startColor: ListColor;
  endColor: ListColor;
  disabled?: boolean;
  onStartChange: (color: ListColor) => void;
  onEndChange: (color: ListColor) => void;
}

export default function ListColorSlider(props: ListColorSliderProps) {
  const startColor = () => getListColorHex(props.startColor);
  const endColor = () => getListColorHex(props.endColor);

  return (
    <div class="color-slider-pair">
      <div class="color-slider-option">
        <label for={`${props.id}-start`}>Od</label>
        <div class="color-slider-control">
          <input
            id={`${props.id}-start`}
            class="color-slider"
            type="range"
            min="0"
            max="359"
            step="1"
            value={getListColorHue(props.startColor)}
            aria-label="Kolor początkowy gradientu"
            disabled={props.disabled}
            onInput={(event) => props.onStartChange(hueToListColor(event.currentTarget.valueAsNumber))}
          />
          <output
            class="color-slider-preview"
            style={{ "background-color": startColor() }}
            aria-label={`Kolor początkowy ${startColor()}`}
          />
        </div>
      </div>
      <div class="color-slider-option">
        <label for={`${props.id}-end`}>Do</label>
        <div class="color-slider-control">
          <input
            id={`${props.id}-end`}
            class="color-slider"
            type="range"
            min="0"
            max="359"
            step="1"
            value={getListColorHue(props.endColor)}
            aria-label="Kolor końcowy gradientu"
            disabled={props.disabled}
            onInput={(event) => props.onEndChange(hueToListColor(event.currentTarget.valueAsNumber))}
          />
          <output
            class="color-slider-preview"
            style={{ "background-color": endColor() }}
            aria-label={`Kolor końcowy ${endColor()}`}
          />
        </div>
      </div>
    </div>
  );
}
