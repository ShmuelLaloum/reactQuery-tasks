import TaskList from './components/TaskList'
import AddTaskForm from './components/AddTaskForm'

export default function App() {
  return (
    <div>
      <h1>ניהול משימות</h1>
      <AddTaskForm />
      <TaskList />
    </div>
  )
}
