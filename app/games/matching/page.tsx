"use client";

import { useState, useEffect, useRef } from "react";
import { attributes, Attribute } from "@/data/attributesData";

interface VerseOption {
  id: number;
  verse: string;
}

export default function AttributesGame() {
  const [currentSet, setCurrentSet] = useState(1);
  const attributesPerSet = 10;
  const totalSets = Math.ceil(attributes.length / attributesPerSet);

  const [shuffledVerses, setShuffledVerses] = useState<VerseOption[]>([]);
  const [selectedAttribute, setSelectedAttribute] = useState<Attribute | null>(null);
  const [selectedVerse, setSelectedVerse] = useState<VerseOption | null>(null);
  const [details, setDetails] = useState<string>("");
  const [score, setScore] = useState(0);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);

  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentAttributes = attributes.slice(
    (currentSet - 1) * attributesPerSet,
    currentSet * attributesPerSet
  );

  useEffect(() => {
    const verseOptions: VerseOption[] = currentAttributes.map((attr) => ({
      id: attr.id,
      verse: attr.verse,
    }));

    // Fisher-Yates shuffle for unbiased randomization
    for (let i = verseOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [verseOptions[i], verseOptions[j]] = [verseOptions[j], verseOptions[i]];
    }

    setShuffledVerses(verseOptions);
    setScore(0);
    setMatchedIds([]);
    setSelectedAttribute(null);
    setSelectedVerse(null);
    setDetails("");
  }, [currentSet]);

  const clearPendingReset = () => {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  };

  const handleAttributeClick = (attr: Attribute) => {
    if (matchedIds.includes(attr.id)) return;
    clearPendingReset();
    // If a previous mismatch left a lone verse selected, reset it cleanly
    if (selectedAttribute && selectedVerse) {
      setSelectedVerse(null);
    }
    setSelectedAttribute(attr);
  };

  const handleVerseClick = (verseOpt: VerseOption) => {
    if (matchedIds.includes(verseOpt.id)) return;
    clearPendingReset();
    if (selectedAttribute && selectedVerse) {
      setSelectedAttribute(null);
    }
    setSelectedVerse(verseOpt);
  };

  useEffect(() => {
    if (!selectedAttribute || !selectedVerse) return;

    // Match by ID OR identical trimmed verse string (handles shared verses cleanly)
    const isMatch =
      selectedAttribute.id === selectedVerse.id ||
      selectedAttribute.verse.trim() === selectedVerse.verse.trim();

    if (isMatch) {
      // Lock the matched verse ID corresponding to the selected attribute
      const matchedVerseId =
        selectedAttribute.id === selectedVerse.id
          ? selectedVerse.id
          : selectedAttribute.id;

      setDetails(
        `Congratulations! Correct match.\n\nAttribute: ${selectedAttribute.arabic} (${selectedAttribute.transliteration} - ${selectedAttribute.meaning})\n\nQuran Reference: ${selectedAttribute.verse}\nQuran Text: ${selectedAttribute.quranText}\n\nExplanation (Tafsir): ${selectedAttribute.explanation}\n\nHadith: ${selectedAttribute.hadith}`
      );
      setScore((prev) => prev + 1);
      setMatchedIds((prev) =>
        prev.includes(matchedVerseId) ? prev : [...prev, matchedVerseId]
      );
      setSelectedAttribute(null);
      setSelectedVerse(null);
    } else {
      setDetails("Incorrect match. Try again!");
      clearTimerRef.current = setTimeout(() => {
        setSelectedAttribute(null);
        setSelectedVerse(null);
      }, 1500);
    }

    return () => clearPendingReset();
  }, [selectedAttribute, selectedVerse]);

  const handleNextSet = () => {
    if (currentSet < totalSets) setCurrentSet((prev) => prev + 1);
  };

  const handlePreviousSet = () => {
    if (currentSet > 1) setCurrentSet((prev) => prev - 1);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-green-800">
          Allah&apos;s Attributes Matching Game
        </h1>
        <p className="mt-4 text-lg text-gray-700">
          Match each attribute of Allah SWT to its correct Surah and Verse from
          the Quran. On correct match, learn more from Quran, Hadith, and Tafsir.
          Set {currentSet} of {totalSets}.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Attributes Column */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Attributes</h2>
          <div className="grid grid-cols-1 gap-4">
            {currentAttributes.map((attr) => {
              const isMatched = matchedIds.includes(attr.id);
              const isSelected = selectedAttribute?.id === attr.id;
              return (
                <button
                  key={attr.id}
                  onClick={() => handleAttributeClick(attr)}
                  disabled={isMatched}
                  className={`p-4 rounded-lg shadow-md text-left transition ${
                    isMatched
                      ? "bg-green-200 text-green-900 cursor-not-allowed"
                      : "bg-white hover:bg-gray-200"
                  } ${isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""}`}
                >
                  {attr.arabic} ({attr.transliteration} - {attr.meaning})
                </button>
              );
            })}
          </div>
        </div>

        {/* Verses Column */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Surah and Verse</h2>
          <div className="grid grid-cols-1 gap-4">
            {shuffledVerses.map((verseOpt) => {
              const isMatched = matchedIds.includes(verseOpt.id);
              const isSelected = selectedVerse?.id === verseOpt.id;
              return (
                <button
                  key={verseOpt.id}
                  onClick={() => handleVerseClick(verseOpt)}
                  disabled={isMatched}
                  className={`p-4 rounded-lg shadow-md text-left transition ${
                    isMatched
                      ? "bg-green-200 text-green-900 cursor-not-allowed"
                      : "bg-white hover:bg-gray-200"
                  } ${isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""}`}
                >
                  {verseOpt.verse}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Details Text Box */}
      <div className="mt-8 p-6 bg-white rounded-lg shadow-md whitespace-pre-line">
        <h2 className="text-2xl font-semibold mb-4">Details</h2>
        {details || "Select an attribute and a verse to match."}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center">
        <p className="text-xl">
          Score: {score} / {currentAttributes.length}
        </p>
        {score === currentAttributes.length && (
          <p className="text-green-600 font-bold mt-2">
            Well done! All matched for Set {currentSet}.
          </p>
        )}
        <div className="mt-4 flex justify-center gap-4">
          <button
            onClick={handlePreviousSet}
            disabled={currentSet === 1}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400"
          >
            Previous Set
          </button>
          <button
            onClick={handleNextSet}
            disabled={currentSet === totalSets}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400"
          >
            Next Set
          </button>
        </div>
      </footer>
    </div>
  );
}
