<script setup>
// A rupee amount, typed as a number and a unit joined in one box: [15][Cr|L|k]
// is ₹15 lakh. From Labs' Portfolio Engine, for every site.
//
// Picking another unit keeps the number and changes the amount (15 L → 15 Cr).
// The label shows the amount in full, so a slip of the unit is easy to see.
// The model is in rupees, or "" while the box is empty.
import { ref, useId, watch } from "vue";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";

defineProps({
  // Without one, just the box, when something else labels it.
  label: { type: String, default: undefined },
  // The input's name for a screen reader, when there is no label.
  aria: { type: String, default: undefined },
});
const value = defineModel({ type: [Number, String], default: 0 });

const id = useId();
const UNITS = [{ value: 1e7, label: "Cr" }, { value: 1e5, label: "L" }, { value: 1e3, label: "k" }];
// The unit an amount reads best in: crores from one crore, lakhs from one lakh,
// thousands below.
const unitFor = (v) => (Math.abs(v) >= 1e7 ? 1e7 : Math.abs(v) >= 1e5 ? 1e5 : 1e3);
const paise = (v) => Math.round(v * 100) / 100;
// Every digit of the amount, so ₹2,75,903 shows as 2.75903 L and not 2.76 L:
// editing a shortened number would quietly change the amount. Nine decimals
// hold a paisa in crores, and drop floating point's tail.
const inUnit = (v, u) => (v === "" ? "" : Math.round((Number(v) / u) * 1e9) / 1e9);

const unit = ref(unitFor(Number(value.value) || 0));
const number = ref(inUnit(value.value, unit.value));

const setNumber = (v) => {
  number.value = v;
  value.value = v === "" ? "" : paise(Number(v) * unit.value);
};
const setUnit = (u) => {
  unit.value = u;
  setNumber(number.value);
};
// An amount set from outside, such as a reset, is shown afresh.
watch(value, (v) => {
  const shown = number.value === "" ? "" : paise(Number(number.value) * unit.value);
  if (v === shown) return;
  if (v !== "") unit.value = unitFor(Number(v));
  number.value = inUnit(v, unit.value);
});
const full = (v) => (v === "" ? "" : `₹${Math.round(Number(v) || 0).toLocaleString("en-IN")}`);
</script>

<template>
  <div class="min-w-0" :class="label && 'space-y-1.5'">
    <Label v-if="label" :for="id" class="text-muted-foreground">{{ label }} <span class="font-normal tabular-nums">{{ full(value) }}</span></Label>
    <div class="flex">
      <Input
        :id="id" :model-value="number" type="number" min="0" step="any" inputmode="decimal"
        class="h-9 min-w-0 rounded-r-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        :aria-label="label ? undefined : aria" @update:model-value="setNumber"
      />
      <Segmented
        :model-value="unit" :options="UNITS" :label="`${aria ?? label}: unit`"
        class="shrink-0 rounded-l-none border-l-0 [&>button]:px-2" @update:model-value="setUnit"
      />
    </div>
  </div>
</template>
