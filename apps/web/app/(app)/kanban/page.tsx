import { loadTaskScreen } from '@/lib/tasks/screen'
import { KanbanView } from '@/components/tasks/KanbanView'

export const metadata = { title: 'Tablero · Mi trabajo · CompaaS IA' }

export default async function KanbanPage() {
  const { tasks, members, systems, currentProfileId } = await loadTaskScreen()
  return <KanbanView tasks={tasks} members={members} systems={systems} currentProfileId={currentProfileId} />
}
