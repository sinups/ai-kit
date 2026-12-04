import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBan,
  IconCircleCheck,
  IconCircleDashed,
  IconClock,
  IconLock,
  IconPlayerPlay,
  type Icon,
} from '@tabler/icons-react';

export type AgentUiStatus =
  | 'idle'
  | 'pending'
  | 'running'
  | 'success'
  | 'warning'
  | 'error'
  | 'disabled'
  | 'needs-auth';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/** `live` is a dot with a halo, `dot` a still dot, `icon` the status icon, `none` only the word */
export type StatusSign = 'live' | 'dot' | 'icon' | 'none';

export interface StatusMeta {
  /** Mantine color key */
  color: string;
  /** Tone the status is painted with */
  tone: StatusTone;
  /** Sign a look with dots draws next to the label */
  mark: StatusSign;
  /** Default English label */
  label: string;
  /** Icon shown when the status is not in progress */
  icon: Icon;
  /** Whether the status is in progress and is shown with a loader */
  loading: boolean;
}

const STATUS_META: Record<AgentUiStatus, StatusMeta> = {
  idle: {
    color: 'gray',
    tone: 'neutral',
    mark: 'icon',
    label: 'Idle',
    icon: IconCircleDashed,
    loading: false,
  },
  pending: {
    color: 'gray',
    tone: 'neutral',
    mark: 'dot',
    label: 'Pending',
    icon: IconClock,
    loading: true,
  },
  running: {
    color: 'blue',
    tone: 'info',
    mark: 'live',
    label: 'Running',
    icon: IconPlayerPlay,
    loading: true,
  },
  success: {
    color: 'green',
    tone: 'success',
    mark: 'none',
    label: 'Success',
    icon: IconCircleCheck,
    loading: false,
  },
  warning: {
    color: 'yellow',
    tone: 'warning',
    mark: 'dot',
    label: 'Warning',
    icon: IconAlertTriangle,
    loading: false,
  },
  error: {
    color: 'red',
    tone: 'danger',
    mark: 'none',
    label: 'Error',
    icon: IconAlertCircle,
    loading: false,
  },
  disabled: {
    color: 'gray',
    tone: 'neutral',
    mark: 'icon',
    label: 'Disabled',
    icon: IconBan,
    loading: false,
  },
  'needs-auth': {
    color: 'orange',
    tone: 'warning',
    mark: 'dot',
    label: 'Needs auth',
    icon: IconLock,
    loading: false,
  },
};

export const AGENT_UI_STATUSES = Object.keys(STATUS_META) as AgentUiStatus[];

export function getStatusMeta(status: AgentUiStatus): StatusMeta {
  return STATUS_META[status] ?? STATUS_META.idle;
}
