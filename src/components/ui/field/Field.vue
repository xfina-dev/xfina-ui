<script setup>
// One labelled control: a Select when `options` or `groups` is given (or, with
// `buttons`, all the options side by side as a Segmented), otherwise an Input. From Labs' Portfolio Engine, for every site.
//
// The label is tied to its control, so clicking it focuses the control and a
// screen reader names it. `unit` ("%", "₹", "months") sits inside the box on
// the side it is read: a currency sign before the number, anything else after.
import { computed, useId } from "vue";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const props = defineProps({
  label: { type: String, default: undefined },
  modelValue: { type: [String, Number], default: undefined },
  // Strings, or { value, label } where the label differs from the value.
  options: { type: Array, default: undefined },
  // Shows `options` as buttons, one click each, for two or three short ones.
  buttons: { type: Boolean, default: false },
  // [{ label, options }], each under its label with a divider between.
  groups: { type: Array, default: undefined },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: "text" },
  min: { type: [String, Number], default: undefined },
  max: { type: [String, Number], default: undefined },
  placeholder: { type: String, default: undefined },
  unit: { type: String, default: undefined },
  // A line under the control, tied to it for a screen reader.
  hint: { type: String, default: undefined },
  class: { type: [Boolean, null, String, Object, Array], required: false, skipCheck: true },
});
defineEmits(["update:modelValue"]);

const id = useId();
const item = (o) => (typeof o === "object" ? o : { value: o, label: String(o) });
const lists = computed(() => {
  const groups = props.groups ?? (props.options ? [{ options: props.options }] : null);
  return groups?.map((g) => ({ label: g.label, options: g.options.map(item) }));
});
const buttons = computed(() => (props.buttons && props.options ? props.options.map(item) : null));
const before = computed(() => props.unit === "₹" || props.unit === "$");
const number = computed(() => props.type === "number");
</script>

<template>
  <div :class="cn('min-w-0 space-y-1.5', props.class)">
    <Label v-if="label || $slots.label" :id="`${id}-label`" :for="buttons ? undefined : id" class="text-muted-foreground"><slot name="label">{{ label }}</slot></Label>
    <Segmented
      v-if="buttons" :id="id" :model-value="modelValue" :options="buttons" :disabled="disabled ? buttons.map((o) => o.value) : []"
      :aria-labelledby="label || $slots.label ? `${id}-label` : undefined" :aria-describedby="hint && `${id}-hint`"
      class="flex w-full [&>button]:flex-auto [&>button]:whitespace-nowrap [&>button]:px-1.5 [&>button]:text-xs sm:[&>button]:text-sm"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <Select v-else-if="lists" :model-value="modelValue" :disabled="disabled" @update:model-value="$emit('update:modelValue', $event)">
      <SelectTrigger :id="id" class="h-9 bg-background shadow-sm" :aria-describedby="hint && `${id}-hint`"><SelectValue :placeholder="placeholder" /></SelectTrigger>
      <SelectContent :body-lock="false">
        <template v-for="(g, i) in lists" :key="i">
          <SelectSeparator v-if="i" />
          <SelectGroup>
            <SelectLabel v-if="g.label">{{ g.label }}</SelectLabel>
            <SelectItem v-for="o in g.options" :key="o.value" :value="o.value">{{ o.label }}</SelectItem>
          </SelectGroup>
        </template>
      </SelectContent>
    </Select>
    <div v-else class="relative">
      <span v-if="unit" class="pointer-events-none absolute inset-y-0 flex items-center text-sm text-muted-foreground" :class="before ? 'left-3' : 'right-3'">{{ unit }}</span>
      <Input
        :id="id" :model-value="modelValue" :type="type" :min="min" :max="max" :disabled="disabled" :placeholder="placeholder"
        :step="number ? 'any' : undefined" :inputmode="number ? 'decimal' : undefined" :aria-describedby="hint && `${id}-hint`"
        :class="cn('h-9', number && 'tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none', unit && (before ? 'pl-7' : unit.length > 2 ? 'pr-16' : 'pr-8'))"
        @update:model-value="$emit('update:modelValue', $event)"
      />
    </div>
    <p v-if="hint" :id="`${id}-hint`" class="text-xs text-muted-foreground">{{ hint }}</p>
  </div>
</template>
