import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

// Top universities database
const UNIVERSITIES = [
  'Stanford University',
  'Massachusetts Institute of Technology (MIT)',
  'Harvard University',
  'California Institute of Technology (Caltech)',
  'University of California, Berkeley',
  'Carnegie Mellon University',
  'University of Oxford',
  'University of Cambridge',
  'ETH Zurich',
  'National University of Singapore (NUS)',
  'Georgia Institute of Technology',
  'University of Washington',
  'University of Illinois Urbana-Champaign',
  'University of Michigan',
  'Cornell University',
  'Princeton University',
  'Yale University',
  'Columbia University',
  'University of Toronto',
  'Imperial College London',
  'University of California, Los Angeles (UCLA)',
  'University of Southern California (USC)',
  'University of Texas at Austin',
  'New York University (NYU)',
  'Duke University',
  'Northwestern University',
  'University of Pennsylvania',
  'Brown University',
  'Dartmouth College',
  'University of Chicago',
  'Rice University',
  'Vanderbilt University',
  'University of Wisconsin-Madison',
  'University of Maryland',
  'Purdue University',
  'Ohio State University',
  'Pennsylvania State University',
  'University of Florida',
  'University of North Carolina at Chapel Hill',
  'University of Virginia',
  'Indian Institute of Technology (IIT) Bombay',
  'Indian Institute of Technology (IIT) Delhi',
  'Indian Institute of Technology (IIT) Madras',
  'Indian Institute of Technology (IIT) Kanpur',
  'Indian Institute of Technology (IIT) Kharagpur',
  'Tsinghua University',
  'Peking University',
  'National Taiwan University',
  'Seoul National University',
  'University of Tokyo',
  'Kyoto University',
  'University of Melbourne',
  'University of Sydney',
  'Australian National University',
];

interface UniversityAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (university: string) => void;
}

export default function UniversityAutocomplete({ value, onChange, onSelect }: UniversityAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  useEffect(() => {
    if (value.length >= 2) {
      const filtered = UNIVERSITIES.filter(uni =>
        uni.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 6); // Show top 6 matches
      
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
      setSelectedIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }
  }, [value]);

  const handleSelect = (university: string) => {
    onChange(university);
    onSelect(university);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[selectedIndex]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onFocus={() => value.length >= 2 && suggestions.length > 0 && setShowSuggestions(true)}
        placeholder="e.g., MIT, Stanford University"
        className="input"
        autoComplete="off"
        required
      />
      
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto"
          >
            {suggestions.map((uni, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSelect(uni)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full px-4 py-3 text-left transition-colors border-b border-gray-100 last:border-b-0 flex items-center gap-3 ${
                  index === selectedIndex
                    ? 'bg-blue-50 border-l-4 border-l-blue-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                <GraduationCap size={18} className={index === selectedIndex ? 'text-blue-600' : 'text-gray-400'} />
                <p className="text-sm font-medium text-gray-900">{uni}</p>
              </button>
            ))}
            
            {/* Hint at bottom */}
            <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 border-t border-gray-200">
              <span className="font-medium">Pro tip:</span> Use arrow keys to navigate, Enter to select
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}






