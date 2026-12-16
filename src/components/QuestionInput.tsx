import type { Question, SafeQuestion, StudyLocale } from "../../shared/types.ts";

type Response = Question["correctAnswer"];

export function QuestionInput({
  question,
  response,
  disabled,
  onChange,
  locale,
}: {
  question: SafeQuestion;
  response: Response | null;
  disabled: boolean;
  onChange: (response: Response) => void;
  locale: StudyLocale;
}) {
  const copy = locale === "pt-BR"
    ? { chooseMatch: "Selecione uma associação", moveUp: "Mover para cima", moveDown: "Mover para baixo", confirmOrder: "Confirmar esta ordem" }
    : { chooseMatch: "Choose a match", moveUp: "Move up", moveDown: "Move down", confirmOrder: "Confirm this order" };
  if (question.type === "matching") {
    const mapping = !Array.isArray(response) && response ? response : {};
    return (
      <div className="matching-list">
        {question.matchPrompts?.map((prompt) => (
          <label key={prompt.id}>
            <span>{prompt.text}</span>
            <select
              disabled={disabled}
              value={mapping[prompt.id] ?? ""}
              onChange={(event) =>
                onChange({ ...mapping, [prompt.id]: event.target.value })
              }
            >
              <option value="">{copy.chooseMatch}</option>
              {question.matchChoices?.map((choice) => (
                <option
                  key={choice.id}
                  value={choice.id}
                  disabled={Object.entries(mapping).some(([promptId, choiceId]) => promptId !== prompt.id && choiceId === choice.id)}
                >{choice.text}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "ordering") {
    const order =
      Array.isArray(response) && response.length > 0
        ? response
        : question.options.map((option) => option.id);
    const optionMap = new Map(question.options.map((option) => [option.id, option.text]));
    function move(index: number, direction: -1 | 1) {
      const next = [...order];
      const target = index + direction;
      if (target < 0 || target >= next.length) return;
      const current = next[index];
      const swap = next[target];
      if (!current || !swap) return;
      next[index] = swap;
      next[target] = current;
      onChange(next);
    }
    return (
      <div className="ordering-input">
      <ol className="ordering-list">
        {order.map((id, index) => (
          <li key={id}>
            <span>{optionMap.get(id)}</span>
            <span className="order-actions">
              <button
                type="button"
                aria-label={`${copy.moveUp}: ${optionMap.get(id)}`}
                disabled={disabled || index === 0}
                onClick={() => move(index, -1)}
              >↑</button>
              <button
                type="button"
                aria-label={`${copy.moveDown}: ${optionMap.get(id)}`}
                disabled={disabled || index === order.length - 1}
                onClick={() => move(index, 1)}
              >↓</button>
            </span>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="button secondary compact"
        disabled={disabled}
        onClick={() => onChange(order)}
      >
        {copy.confirmOrder}
      </button>
      </div>
    );
  }

  const selected = Array.isArray(response) ? response : [];
  const multiple = question.type === "multiple_response";
  return (
    <div className="answer-list">
      {question.options.map((option, index) => {
        const checked = selected.includes(option.id);
        return (
          <label key={option.id} className={checked ? "answer selected" : "answer"}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={`answer-${question.id}`}
              checked={checked}
              disabled={disabled}
              onChange={() => {
                if (multiple) {
                  onChange(
                    checked
                      ? selected.filter((id) => id !== option.id)
                      : [...selected, option.id],
                  );
                } else {
                  onChange([option.id]);
                }
              }}
            />
            <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
            <span>{option.text}</span>
          </label>
        );
      })}
    </div>
  );
}
