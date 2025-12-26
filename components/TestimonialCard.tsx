import { Testimonial } from '@/lib/types';
import { Quote } from 'lucide-react';
import RatingStars from './RatingStars';

interface TestimonialCardProps {
  testimonial: Testimonial;
}

export default function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <Quote className="text-ocean mb-4" size={32} />
      <p className="text-gray-700 mb-4 italic">&ldquo;{testimonial.text}&rdquo;</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-ink">{testimonial.name}</p>
          <p className="text-sm text-gray-600">{testimonial.country}</p>
        </div>
        {testimonial.rating && <RatingStars rating={testimonial.rating} />}
      </div>
    </div>
  );
}
