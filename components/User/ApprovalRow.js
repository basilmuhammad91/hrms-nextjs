"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Loader2 } from "lucide-react";
import { TableCell } from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const ApprovalRow = ({ record, handleStatusChange, isUpdating, onReject }) => {
  const [editedCheckIn, setEditedCheckIn] = useState(formatForDateTimeInput(record.checkInTime));
  const [editedCheckOut, setEditedCheckOut] = useState(formatForDateTimeInput(record.checkOutTime));
  const [rejectionReason, setRejectionReason] = useState("");

  const formatForDateTimeInput = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  };

  const handleApprove = () => {
    if (record.type === "attendance") {
      const checkInTime = new Date(editedCheckIn);
      const checkOutTime = new Date(editedCheckOut);
      
      if (checkOutTime <= checkInTime) {
        toast.error("Check-out time must be after check-in time");
        return;
      }

      handleStatusChange(record._id, "Approved", record.type, {
        checkInTime: checkInTime.toISOString(),
        checkOutTime: checkOutTime.toISOString()
      });
    } else {
      handleStatusChange(record._id, "Approved", record.type);
    }
  };

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="group hover:bg-muted/50"
    >
      {/* Existing table cells */}
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          {/* Approve Dialog */}
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="hidden group-hover:inline-flex"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 text-green-500" />
                )}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Approval</DialogTitle>
                <DialogDescription>
                  {record.type === "attendance" 
                    ? "Adjust times if needed" 
                    : "Approve this request"}
                </DialogDescription>
              </DialogHeader>
              
              {record.type === "attendance" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Check-in Time
                    </label>
                    <input
                      type="datetime-local"
                      value={editedCheckIn}
                      onChange={(e) => setEditedCheckIn(e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Check-out Time
                    </label>
                    <input
                      type="datetime-local"
                      value={editedCheckOut}
                      onChange={(e) => setEditedCheckOut(e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
              )}

              <DialogFooter>
                <DialogClose asChild>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline">Cancel</Button>
                    <Button 
                      onClick={handleApprove}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Confirm Approval
                    </Button>
                  </div>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Reject Dialog (keep existing implementation) */}
        </div>
      </TableCell>
    </motion.tr>
  );
};

export default ApprovalRow;