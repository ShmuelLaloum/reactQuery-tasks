import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import type { Task } from "./TaskList";

export default function AddTaskForm() {
  const queryClient = useQueryClient();

  const addTaskMutation = useMutation({
    mutationFn: async (newTask: Omit<Task, "id">) => {
      const res = await fetch("http://localhost:3001/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });

      if (!res.ok) throw new Error("שגיאה בהוספת משימה");
      return res.json();
    },

    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      const previousTasks = queryClient.getQueryData<Task[]>(["tasks"]);

      queryClient.setQueryData<Task[]>(["tasks"], (old) => [
        ...(old ?? []),
        { id: Date.now(), ...newTask },
      ]);

      return { previousTasks };
    },

    onError: (_err, _newTask, context) => {
      queryClient.setQueryData(["tasks"], context?.previousTasks);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = (
      e.currentTarget.elements.namedItem("title") as HTMLInputElement
    ).value;

    if (!title.trim()) return;

    addTaskMutation.mutate({ title, done: false });
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="title" placeholder="שם המשימה" />
      <button disabled={addTaskMutation.isPending}>הוסף</button>
    </form>
  );
}
