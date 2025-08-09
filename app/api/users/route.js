import connectDB from '@/utils/dbConnect';
import User from '@/models/user.models'; // Assuming you store users in Attendance for now
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { message: "Username and password are required." },
        { status: 400 }
      );
    }

    await connectDB();

    // 🔐 Authenticate user (ideally use hashed passwords in real app)
    const user = await User.findOne({ username });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (user.password !== password) {
      return NextResponse.json(
        { message: "Incorrect password." },
        { status: 401 }
      );
    }

    // 🟢 Success
    return NextResponse.json(
      {
        message: "Login successful.",
        data: {
          username: user.username,
          id: user._id
          // Avoid sending password!
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      {
        message: "Internal server error.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
