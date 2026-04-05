import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";

function ConfirmActionDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  loading = false,
  onClose,
  onConfirm,
  confirmColor = "primary",
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2">{description}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="contained" color={confirmColor} onClick={onConfirm} disabled={loading}>
          {loading ? "Processing..." : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ConfirmActionDialog;
