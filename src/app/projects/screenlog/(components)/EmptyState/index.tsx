import Button from "@/shared/components/Button";
import { EmptyStateMessage, EmptyStateTitle, EmptyStateWrapper } from "./style";

interface EmptyStateProps {
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const EmptyState = ({ title, message, action }: EmptyStateProps) => (
  <EmptyStateWrapper>
    <EmptyStateTitle>{title}</EmptyStateTitle>
    {message && <EmptyStateMessage>{message}</EmptyStateMessage>}
    {action && <Button variant="outline" text={action.label} onClick={action.onClick} />}
  </EmptyStateWrapper>
);

export default EmptyState;
