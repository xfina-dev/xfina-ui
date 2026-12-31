// Field and MoneyInput: a labelled control, and a rupee amount with its unit.

import { describe, expect, test } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { Field, MoneyInput } from "@/index.js";

describe("Field", () => {
  test("ties the label and the hint to the input", () => {
    const wrapper = mount(Field, { props: { label: "Growth", modelValue: 12, type: "number", hint: "A year" } });
    const input = wrapper.get("input");
    expect(wrapper.get("label").attributes("for")).toBe(input.attributes("id"));
    expect(wrapper.get("p").attributes("id")).toBe(input.attributes("aria-describedby"));
  });

  test("is a Select, tied to the label, when there are options", () => {
    const wrapper = mount(Field, { props: { label: "Income", modelValue: "a", options: [{ value: "a", label: "Up to 50 lakh" }] } });
    expect(wrapper.find("input").exists()).toBe(false);
    expect(wrapper.get("label").attributes("for")).toBe(wrapper.get("[role=combobox]").attributes("id"));
  });

  test("shows options as buttons, named by the label, when asked", async () => {
    const wrapper = mount(Field, { props: { label: "Pay by", modelValue: "bank", buttons: true, hint: "One click", options: [{ value: "bank", label: "Bank" }, "card"] } });
    const group = wrapper.get("[role=group]");
    expect(wrapper.find("[role=combobox]").exists()).toBe(false);
    expect(group.attributes("aria-labelledby")).toBe(wrapper.get("label").attributes("id"));
    expect(group.attributes("aria-describedby")).toBe(wrapper.get("p").attributes("id"));
    await wrapper.findAll("button")[1].trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([["card"]]);
    await wrapper.setProps({ disabled: true });
    expect(wrapper.findAll("button").every((b) => b.element.disabled)).toBe(true);
  });

  test("puts a currency before the number and any other unit after it", () => {
    const side = (unit) => mount(Field, { props: { label: "x", unit } }).get("span").classes();
    expect(side("₹")).toContain("left-3");
    expect(side("%")).toContain("right-3");
  });
});

describe("MoneyInput", () => {
  const money = (modelValue) => {
    const wrapper = mount(MoneyInput, {
      props: { label: "Price", modelValue, "onUpdate:modelValue": (v) => wrapper.setProps({ modelValue: v }) },
    });
    return wrapper;
  };
  const chosen = (wrapper) => wrapper.get("[aria-pressed=true]").text();

  test("shows every digit in the unit that reads best, and the amount in full", () => {
    const wrapper = money(275903);
    expect(wrapper.get("input").element.value).toBe("2.75903");
    expect(chosen(wrapper)).toBe("L");
    expect(wrapper.get("label").text()).toContain("₹2,75,903");
  });

  test("typing sets rupees, and another unit keeps the number", async () => {
    const wrapper = money(1500000);
    await wrapper.get("input").setValue("17");
    expect(wrapper.props("modelValue")).toBe(1700000);
    await wrapper.findAll("button")[0].trigger("click");
    expect(wrapper.props("modelValue")).toBe(170000000);
    expect(wrapper.get("input").element.value).toBe("17");
  });

  test("an emptied box is empty, not zero", async () => {
    const wrapper = money(50000);
    await wrapper.get("input").setValue("");
    expect(wrapper.props("modelValue")).toBe("");
    expect(wrapper.get("input").element.value).toBe("");
  });

  test("shows an amount set from outside, after an empty box too", async () => {
    const wrapper = money("");
    await wrapper.setProps({ modelValue: 63999 });
    await nextTick();
    expect(wrapper.get("input").element.value).toBe("63.999");
    expect(chosen(wrapper)).toBe("k");
  });
});
