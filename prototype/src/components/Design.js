import React, { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";

export function Counter({ value, format }) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    if (reduced) return;
    const animation = animate(0, value, {
      duration: 0.85,
      onUpdate: (number) => setCurrent(Math.round(number)),
    });
    return () => animation.stop();
  }, [value, reduced]);
  return (
    <b aria-label={format(value)}>
      <span aria-hidden="true">{format(reduced ? value : current)}</span>
    </b>
  );
}

export function Brand() {
  return (
    <div className="brand">
      <i aria-hidden="true">R</i>
      <div>
        ROVEXA<small>ARMEK FINANCIAL SERVICES</small>
      </div>
    </div>
  );
}

export function CardArt({ readiness = false }) {
  const reduced = useReducedMotion();
  return (
    <div className="scene" aria-hidden={!readiness}>
      <div className="orbit" />
      <motion.div
        className="float"
        whileHover={reduced ? undefined : { scale: 1.035 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <div className="metal">
          <div className="cardTop">
            ROVEXA <span>◔</span>
          </div>
          <div className="chip" />
          <div className="digits">
            {readiness ? "Ready to apply" : "••••　••••　••••　0842"}
          </div>
          <div className="cardBottom">
            {readiness ? "APPLICATION STATUS" : "ARMEK FINANCIAL SERVICES"}{" "}
            <b>Signature</b>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export const currency = (value) =>
  value == null
    ? "—"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(value);
export const estimate = (amount, months) =>
  amount > 0 && months > 0
    ? (amount * 0.01) / (1 - Math.pow(1.01, -months))
    : null;
export const rejection = (state) =>
  state?.rejection_reason ||
  state?.risk?.rejection_reason ||
  (state?.stage === "REJECTED" ? "REJECTED" : "");
