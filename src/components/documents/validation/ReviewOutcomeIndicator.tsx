import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import ValidatorNameCaption from './ValidatorNameCaption'
import { buildReviewTooltip, DocumentReviewOutcome } from './documentValidationStatus'

const OUTCOME_STYLE: Record<DocumentReviewOutcome, { icon: string; color: string }> = {
  validated: { icon: 'akar-icons:circle-check-fill', color: 'success.main' },
  rejected: { icon: 'akar-icons:circle-x-fill', color: 'error.main' }
}

interface ReviewOutcomeIndicatorProps {
  outcome: DocumentReviewOutcome
  reviewerName: string | null
  reviewedAt?: string | null
  notes?: string | null

  /** Reemplaza el tooltip por defecto ("Validado por … el …"). */
  tooltip?: string
  iconSize?: number
}

/** Tilde verde (validado) o cruz roja (rechazado) con el nombre de quien lo revisó debajo. */
const ReviewOutcomeIndicator = ({
  outcome,
  reviewerName,
  reviewedAt,
  notes,
  tooltip,
  iconSize = 20
}: ReviewOutcomeIndicatorProps) => {
  const style = OUTCOME_STYLE[outcome]

  return (
    <Tooltip title={tooltip || buildReviewTooltip(outcome, reviewerName, reviewedAt, notes)}>
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 0, maxWidth: '100%' }}
      >
        <Box sx={{ color: style.color, display: 'flex' }}>
          <Icon icon={style.icon} fontSize={iconSize} />
        </Box>
        <ValidatorNameCaption name={reviewerName} />
      </Box>
    </Tooltip>
  )
}

export default ReviewOutcomeIndicator
