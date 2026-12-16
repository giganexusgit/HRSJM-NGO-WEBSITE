"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import testimonialsData from "@/data/testimonials.json";
import TestimonialCard, { type TestimonialItem } from "./TestimonialCard";
import styles from "./events.module.css";

const testimonials: TestimonialItem[] = testimonialsData;

export default function Testimonials() {
  const [startIndex, setStartIndex] = useState(0);

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % testimonials.length);
  };

  const orderedTestimonials = testimonials.map(
    (_, idx) => testimonials[(startIndex + idx) % testimonials.length]
  );

  return (
    <section className={styles.testimonials} aria-labelledby="testimonials-heading">
      <div className={styles.sectionInner}>
        <div className={styles.testimonialsHeader}>
          <div>
            <p className={styles.sectionEyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Voices from Our Events
            </p>
            <h2 id="testimonials-heading" className={styles.testimonialsTitle}>
              What People Say
            </h2>
          </div>

          <div className={styles.upcomingControls}>
            <button
              type="button"
              onClick={handlePrev}
              className={styles.controlCircle}
              aria-label="Previous testimonial"
              style={{ cursor: "pointer" }}
            >
              <ArrowLeft size={15} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={styles.controlCircle}
              aria-label="Next testimonial"
              style={{ cursor: "pointer" }}
            >
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className={styles.testimonialsGrid}>
          {orderedTestimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}