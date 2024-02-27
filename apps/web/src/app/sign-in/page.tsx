"use client";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import InputAdornment from "@mui/material/InputAdornment";
import { signIn, type SignInInput } from "aws-amplify/auth";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const handleMouseDownPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
  };

  async function handleSignIn({ username, password }: SignInInput) {
    try {
      const { isSignedIn, nextStep } = await signIn({ username, password });
      console.log("handleSignIn: ", isSignedIn, nextStep);
      return { isSignedIn, nextStep };
    } catch (error) {
      console.log("error signing in", error);
    }
  }

  const onSignIn = async () => {
    await handleSignIn({ username: email, password });
  };

  return (
    <main>
      <Grid container>
        <Grid item xs={12} md={4}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              height: "100vh",
              alignItems: "center",
            }}
          >
            <Paper sx={{ p: 3 }}>
              <Stack direction="column" spacing={2}>
                <Typography variant="h5" component="h1">
                  Log into your account
                </Typography>
                <TextField
                  placeholder="Email Address"
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                />
                <TextField
                  type={passwordVisible ? "text" : "password"}
                  placeholder="Password"
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                        >
                          {passwordVisible ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button variant="contained" onClick={onSignIn}>
                  Log in
                </Button>
              </Stack>
            </Paper>
          </Box>
        </Grid>
        <Grid item xs={12} md={8}>
          Image
        </Grid>
      </Grid>
    </main>
  );
}
