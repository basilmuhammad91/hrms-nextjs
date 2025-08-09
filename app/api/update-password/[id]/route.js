import User from "@/models/user.models";
import connectDB from "@/utils/dbConnect";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/option";

export async function POST(req, { params }) {
  try {
   
    await connectDB();
      const { users,currentPassword, newPassword  } = await req.json();
     console.log(users);
    const session = await getServerSession(authOptions) || {
      user:{
        id:users
      }
    };

    if (!session?.user) {
      return new Response(
        JSON.stringify({
          message: "You must be logged in to update your password",
        }),
        { status: 401 }
      );
    }

    const { id } = await params;
    if (id !== session.user.id) {
      return new Response(
        JSON.stringify({
          message: `You are not authorized to change this password id:${id} and userID:${users} session:${session.user.id}`,
        }),
        { status: 403 }
      );
    }

    const user = await User.findById(id);
    if (!user) {
      return new Response(JSON.stringify({ message: "User not found" }), {
        status: 404,
      });
    }

    const isValidPassword = currentPassword === user.password;

    if (!isValidPassword) {
      return new Response(
        JSON.stringify({ message: "Current password is incorrect" }),
        { status: 400 }
      );
    }

    user.password = newPassword;
    await user.save();

    return new Response(
      JSON.stringify({ message: "Password updated successfully" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating password:", error);
    return new Response(
      JSON.stringify({ message: "Server error", error: error.message }),
      { status: 500 }
    );
  }
}
