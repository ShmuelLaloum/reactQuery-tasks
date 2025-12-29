import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import EditTaskModal from "./EditTaskModal";

export type Task = {
  id: string | number;
  title: string;
  done: boolean;
};

async function fetchTasks(): Promise<Task[]> {
  const res = await fetch("http://localhost:3001/tasks");
  if (!res.ok) throw new Error("שגיאה בטעינת המשימות");
  return res.json();
}

export default function TaskList() {
  const queryClient = useQueryClient();
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
    staleTime: 10000, 
    refetchOnWindowFocus: false,
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string | number) => {
      const res = await fetch(`http://localhost:3001/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("שגיאה במחיקה");
      return taskId;
    },

    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      const previousTasks = queryClient.getQueryData<Task[]>(["tasks"]);

      queryClient.setQueryData<Task[]>(["tasks"], (old) =>
        old?.filter((task) => task.id !== taskId)
      );

      return { previousTasks };
    },

    onError: (_err, _id, context) => {
      queryClient.setQueryData(["tasks"], context?.previousTasks);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async (task: Task) => {
      const res = await fetch(`http://localhost:3001/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });
      if (!res.ok) throw new Error("שגיאה בעדכון");
      return res.json();
    },

    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      const previousTasks = queryClient.getQueryData<Task[]>(["tasks"]);

      queryClient.setQueryData<Task[]>(["tasks"], (old) =>
        old?.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
      );

      return { previousTasks };
    },

    onError: (_err, _task, context) => {
      queryClient.setQueryData(["tasks"], context?.previousTasks);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  if (isLoading) return <p>טוען...</p>;
  if (isError) return <p>{(error as Error).message}</p>;

  return (
    <>
      <button onClick={() => refetch()}>🔄 רענן ידנית</button>

      <ul>
        {data!.map((task) => (
          <li key={task.id}>
            <span
              style={{ cursor: "pointer", marginRight: "10px" }}
              onClick={() => toggleTaskMutation.mutate(task)}
            >
              {task.title} {task.done ? "✅" : "❌"}
            </span>

            <button onClick={() => setEditingTask(task)}>✏️ ערוך</button>

            <button onClick={() => deleteTaskMutation.mutate(task.id)}>
              🗑️ מחק
            </button>
          </li>
        ))}
      </ul>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
        />
      )}
    </>
  );
}
