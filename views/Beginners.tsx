
import React from 'react';
import { MOCK_COURSES } from '../constants';
import { GraduationCap, Tag, User } from 'lucide-react';

const Beginners: React.FC = () => {
  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-3xl font-black uppercase tracking-tighter italic border-b-2 border-red-600 inline-block">Школа Звуку</h2>
        <p className="text-gray-400 mt-2">Ставай профі з нашими менторами. Від першого біта до світових чартів.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {MOCK_COURSES.map((course) => (
          <div key={course.id} className="group relative bg-black border border-white/10 overflow-hidden hover:border-red-600 transition-all rounded-xl">
            <div className="aspect-video relative overflow-hidden">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
              <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded font-black text-sm border border-white/30 shadow-lg">
                {course.price}
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <h3 className="text-xl font-bold group-hover:text-red-600 transition-colors">{course.title}</h3>
              <p className="text-gray-400 text-sm">{course.description}</p>
              
              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <User size={16} className="text-red-600" />
                  </div>
                  <span className="text-xs font-semibold text-gray-300">{course.tutor}</span>
                </div>
                <button className="text-xs font-bold uppercase text-red-600 hover:text-white transition-colors underline decoration-2 underline-offset-4">Детальніше</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hero Tip Section */}
      <section className="bg-gradient-to-br from-red-600 to-black p-10 rounded-2xl border border-white/20 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
             <GraduationCap size={40} className="text-white" />
             <h3 className="text-3xl font-black uppercase">Стань ментором</h3>
          </div>
          <p className="text-lg text-red-100">Маєш досвід? Поділися знаннями та заробляй на навчанні інших. Створи свій власний курс на RedVibe вже сьогодні.</p>
          <button className="px-8 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all">Розпочати навчання</button>
        </div>
        <div className="w-full md:w-1/3 aspect-square bg-black/40 rounded-full flex items-center justify-center p-8">
           <div className="w-full h-full rounded-full border-4 border-dashed border-red-500 animate-[spin_20s_linear_infinite] flex items-center justify-center">
              <p className="text-6xl font-black -rotate-12">FREE</p>
           </div>
        </div>
      </section>
    </div>
  );
};

export default Beginners;
