import React, { useEffect, useState } from "react";
import "./QuizEngineStyle.css";
import ConfirmModal from "./ConfirmModal";

import {
  fetchAvailableSkills,
  fetchSkillQuestions,
  fetchSeenIds,
  buildQuizSet,
  recordSeenIds,
  saveAttempt,
} from "./quizEngineHelpers";

function QuizEngine({ appId, onGoHome }) {
  const [stage, setStage] = useState("select");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);

  const [error, setError] = useState("");
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      const data = await fetchAvailableSkills();
      setSkills(data);
    } catch (err) {
      setError("Could not load skills.");
    }
  };

  const suggestions = skills.filter((skill) =>
    skill.toLowerCase().includes(skillInput.trim().toLowerCase())
  );

  const handleSkillChange = (e) => {
    setSkillInput(e.target.value);
    setSelectedSkill("");
  };

  const selectSkill = (skill) => {
    setSkillInput(skill);
    setSelectedSkill(skill);
  };

  const startQuiz = async () => {
    if (!selectedSkill) return;

    setStage("loading");
    setError("");

    try {
      const [bank, seenIds] = await Promise.all([
        fetchSkillQuestions(selectedSkill),
        fetchSeenIds(appId, selectedSkill),
      ]);

      if (!bank.length) {
        setError("No questions found for this skill.");
        setStage("select");
        return;
      }

      const result = buildQuizSet(bank, seenIds);

      setQuestions(result.questions);
      setAnswers(new Array(result.questions.length).fill(null));
      setCurrentIndex(0);
      setScore(0);

      setQuestions((prev) => {
        prev.poolExhausted = result.poolExhausted;
        return prev;
      });

      setStage("quiz");
    } catch (err) {
      console.error(err);
      setError("Could not load the quiz. Please try again.");
      setStage("select");
    }
  };

  const chooseAnswer = (index) => {
    const updated = [...answers];
    updated[currentIndex] = index;
    setAnswers(updated);
  };

  const submitQuiz = async () => {
    const finalScore = questions.reduce(
      (total, question, index) =>
        total + (question.correctIndex === answers[index] ? 1 : 0),
      0
    );

    setScore(finalScore);
    setStage("results");

    const ids = questions.map((q) => q.id);

    try {
      await recordSeenIds(
        appId,
        selectedSkill,
        ids,
        questions.poolExhausted
      );

      await saveAttempt(
        appId,
        selectedSkill,
        "practice",
        finalScore,
        questions.length,
        ids
      );
    } catch (err) {
      console.error("Saving quiz result failed:", err);
    }
  };

  const goHome = () => {
    if (stage === "quiz" || stage === "loading") {
      setShowExitConfirm(true);
    } else {
      onGoHome();
    }
  };

  const leaveQuiz = () => {
    setShowExitConfirm(false);
    onGoHome();
  };

  if (stage === "loading") {
    return (
      <div className="quiz-overlay">
        <div className="quiz-panel">
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  if (stage === "select") {
    return (
      <div className="quiz-overlay">
        <div className="quiz-panel">
          <div className="quiz-top-bar">
            <button className="quiz-home-button" onClick={goHome}>
              Home
            </button>
          </div>

          <h2>Skill Assessment</h2>
          <p className="quiz-subtext">
            Select a skill to start your assessment.
          </p>

          <div className="skill-search">
            <input
              type="text"
              value={skillInput}
              onChange={handleSkillChange}
              placeholder="Search skill..."
            />

            {skillInput && !selectedSkill && (
              <div className="skill-suggestions">
                {suggestions.length ? (
                  suggestions.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => selectSkill(skill)}
                    >
                      {skill}
                    </button>
                  ))
                ) : (
                  <p>No matching skills</p>
                )}
              </div>
            )}
          </div>

          <button
            className="start-quiz-button"
            disabled={!selectedSkill}
            onClick={startQuiz}
          >
            Start Quiz
          </button>

          {error && <p className="quiz-error">{error}</p>}
        </div>
      </div>
    );
  }

  if (stage === "quiz") {
    const question = questions[currentIndex];
    const selectedAnswer = answers[currentIndex];

    return (
      <div className="quiz-overlay">
        <div className="quiz-panel quiz-large">
          <div className="quiz-top-bar">
            <span>
              {selectedSkill} · Question {currentIndex + 1} of{" "}
              {questions.length}
            </span>

            <button className="quiz-home-button" onClick={goHome}>
              Home
            </button>
          </div>

          <h2 className="quiz-question-text">{question.text}</h2>

          <div className="quiz-options">
            {question.optionOrder.map((option) => (
              <button
                key={option.originalIndex}
                className={`quiz-option-button ${
                  selectedAnswer === option.originalIndex
                    ? "selected"
                    : ""
                }`}
                onClick={() => chooseAnswer(option.originalIndex)}
              >
                {option.text}
              </button>
            ))}
          </div>

          <div className="quiz-navigation">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(currentIndex - 1)}
            >
              Previous
            </button>

            {currentIndex === questions.length - 1 ? (
              <button onClick={submitQuiz}>Submit Quiz</button>
            ) : (
              <button
                onClick={() => setCurrentIndex(currentIndex + 1)}
              >
                Next
              </button>
            )}
          </div>
        </div>

        {showExitConfirm && (
          <ConfirmModal
            message="Are you sure you want to leave the quiz?"
            confirmLabel="Leave"
            cancelLabel="Stay"
            onConfirm={leaveQuiz}
            onCancel={() => setShowExitConfirm(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="quiz-overlay">
      <div className="quiz-panel quiz-large">
        <div className="quiz-top-bar">
          <button className="quiz-home-button" onClick={onGoHome}>
            Home
          </button>
        </div>

        <h2>Quiz Completed</h2>

        <p className="quiz-score">
          Your Score: {score} / {questions.length}
        </p>

        {questions.map((question, index) => (
          <div className="quiz-review-item" key={question.id}>
            <p>
              <strong>
                {index + 1}. {question.text}
              </strong>
            </p>

            <p className="quiz-review-answer">
              Your answer:{" "}
              {answers[index] !== null
                ? question.options[answers[index]]
                : "Not answered"}
            </p>

            <p className="quiz-review-answer">
              Correct answer: {question.options[question.correctIndex]}
            </p>

            {question.explanation && (
              <p className="quiz-review-explanation">
                {question.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default QuizEngine;