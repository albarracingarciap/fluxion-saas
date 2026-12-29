import { loadTaskScreen } from '@/lib/tasks/screen'
import { CalendarView } from '@/components/tasks/CalendarView'

export const metadata = { title: 'Calendario · Mi trabajo · CompaaS IA' }

export default async function CalendarioPage() {
  const { tasks, members, systems, currentProfileId } = await loadTaskScreen()
  return <CalendarView tasks={tasks} members={members} systems={systems} currentProfileId={currentProfileId} />
}
