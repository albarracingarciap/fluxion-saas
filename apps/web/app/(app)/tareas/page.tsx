import { approvalObjectTypeLabel } from '@/lib/approvals/catalog'
import { loadWorkView } from '@/lib/dashboard/home'
import { loadTaskScreen } from '@/lib/tasks/screen'
import { buildWorkSteps } from '@/lib/tasks/work'
import { TasksView, type WorkApproval } from '@/components/tasks/TasksView'
import { getMyOpenRequests, getMyPendingApprovals, type ApprovalRequestRow } from '../aprobaciones/actions'

export const metadata = { title: 'Mi trabajo · CompaaS IA' }

const aprobacion = (r: ApprovalRequestRow): WorkApproval => ({
  id: r.id,
  title: r.object_label ?? approvalObjectTypeLabel(r.object_type),
  type: approvalObjectTypeLabel(r.object_type),
  requestedBy: r.requested_by_name,
  consultation: r.current_step?.kind === 'consultation',
})

export default async function TareasPage() {
  const [{ fluxion, organizationId, tasks, members, systems, currentProfileId }, pendientes, solicitudes] = await Promise.all([
    loadTaskScreen(),
    getMyPendingApprovals(),
    getMyOpenRequests(),
  ])
  const viewerId = currentProfileId ?? ''
  const { view } = await loadWorkView(fluxion, organizationId, viewerId, pendientes.map((a) => a.id))

  return (
    <TasksView
      tasks={tasks}
      members={members}
      systems={systems}
      currentProfileId={currentProfileId}
      steps={buildWorkSteps(view.rows, tasks, viewerId, view.iso)}
      approvals={pendientes.map(aprobacion)}
      requests={solicitudes.filter(s => !pendientes.some(p => p.id === s.id)).map(aprobacion)}
    />
  )
}
