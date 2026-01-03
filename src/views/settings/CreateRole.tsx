"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  Box,
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Typography,
  Card,
} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CreateRole() {
  const router = useRouter();
  const [roleName, setRoleName] = useState("");
  const [roleStatus, setRoleStatus] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName || !roleStatus) {
      toast.error("Please fill all required fields.");

      return;
    }
    setTimeout(() => {
      toast.success("Role created successfully!");
      setTimeout(() => {
        router.push("/settings");
      }, 1000);
    }, 600);
  };

  return (
    <>
      <Card
        sx={{
          p: 3,
          mt: 2,
          boxShadow: "0px 2px 8px rgba(0,0,0,0.05)",
          borderRadius: "12px",
        }}
      >
        {/* Header with Back Button */}
        <Box display="flex" alignItems="center" mb={2}>
          <Box
            component="span"
            sx={{
              mr: 1,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
            onClick={() => router.back()}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-narrow-left"
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M5 12h14" />
              <path d="M5 12l4 4" />
              <path d="M5 12l4 -4" />
            </svg>
          </Box>
          <Typography variant="h4" fontWeight={600} color="#010A1D" className="text-2xl">
            Create Role
          </Typography>
        </Box>
        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Box
            display="flex"
            gap={3}
            flexWrap="wrap"
            sx={{ mb: 5, alignItems: "flex-start", mt: 5 }}
          >
            {/* Role Name */}
            <TextField
              label="Role Name"
              variant="outlined"
              fullWidth
              required
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              sx={{ flex: "1 1 45%" }}
            />
            {/* Role Status */}
            <FormControl fullWidth required sx={{ flex: "1 1 45%" }}>
              <InputLabel>Role Status</InputLabel>
              <Select
                value={roleStatus}
                onChange={(e) => setRoleStatus(e.target.value)}
                label="Role Status"
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
          {/* Buttons */}
          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#9E9E9E",
                textTransform: "none",
                "&:hover": { backgroundColor: "#7E7E7E" },
              }}
              onClick={() => router.back()}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              sx={{
                backgroundColor: "#63B3FF",
                textTransform: "none",
                "&:hover": { backgroundColor: "#42A1FF" },
              }}
              type="submit"
            >
              Create Role
            </Button>
          </Box>
        </form>
      </Card>
      <ToastContainer
        position="top-right"
        autoClose={1500}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  );
}
