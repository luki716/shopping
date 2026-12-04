import type { ListColor } from "../types";
import { getListColorHex, getListColorHue, hueToListColor } from "../utils/listColors";

interface ListColorSliderProps {
  id: string;
  value: ListColor;
  disabled?: boolean;
  onChange: (color: ListColor) => void;
}

export default function ListColorSlider(props: ListColorSliderProps) {
  const selectedColor = () => getListColorHex(props.value);

  return (
    <div class="color-slider-control">
      <input
        id={props.id}
        class="color-slider"
        type="range"
        min="0"
        max="359"
        step="1"
        value={getListColorHue(props.value)}
        aria-label="Wybierz kolor tła"
        disabled={props.disabled}
        onInput={(event) => props.onChange(hueToListColor(event.currentTarget.valueAsNumber))}
      />
      <output
        class="color-slider-preview"
        style={{ "background-color": selectedColor() }}
        aria-label={`Wybrany kolor ${selectedColor()}`}
      />
    </div>
  );
}
