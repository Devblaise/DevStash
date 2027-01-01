import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";

interface UserAvatarProps {
  name: string;
  email: string;
  image: string | null;
  className?: string;
}

// The GitHub or Google picture when there is one, otherwise initials.
export function UserAvatar({ name, email, image, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback>{getInitials(name || email)}</AvatarFallback>
    </Avatar>
  );
}
