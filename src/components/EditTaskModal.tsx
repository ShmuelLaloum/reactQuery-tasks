import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Task } from "./TaskList";

type Props = {
  task: Task;
  onClose: () => void;
};

export default function EditTaskModal({ task, onClose }: Props) {
  const [title, setTitle] = useState(task.title);
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: async (newTitle: string) => {
      const res = await fetch(`http://localhost:3001/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (!res.ok) throw new Error("שגיאה בעדכון");
      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      onClose();
    },
  });

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3>עריכת משימה</h3>

        <input value={title} onChange={(e) => setTitle(e.target.value)} />

        <div style={{ marginTop: "10px" }}>
          <button onClick={() => updateTaskMutation.mutate(title)}>שמור</button>
          <button onClick={onClose}>ביטול</button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const modalStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "8px",
  width: "300px",
};
