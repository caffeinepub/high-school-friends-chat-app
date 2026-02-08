import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import ProfileHeader from '../../components/profile/ProfileHeader';
import FriendsList from './FriendsList';
import FriendRequestsPanel from './FriendRequestsPanel';
import AddFriendCard from './AddFriendCard';
import ConversationThread from './ConversationThread';
import MessageComposer from './MessageComposer';
import SafetyNote from '../../components/safety/SafetyNote';
import BlockUserButton from './BlockUserButton';
import { Principal } from '@dfinity/principal';
import { MessageCircle, Users, UserPlus } from 'lucide-react';

export default function ChatShell() {
  const [selectedFriend, setSelectedFriend] = useState<{ id: Principal; name: string } | null>(null);

  return (
    <div className="flex flex-col h-screen">
      <ProfileHeader />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-80 border-r bg-card/30 backdrop-blur-sm flex flex-col">
          <Tabs defaultValue="friends" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-3 m-2">
              <TabsTrigger value="friends" className="text-xs">
                <Users className="h-4 w-4 mr-1" />
                Friends
              </TabsTrigger>
              <TabsTrigger value="requests" className="text-xs">
                <MessageCircle className="h-4 w-4 mr-1" />
                Requests
              </TabsTrigger>
              <TabsTrigger value="add" className="text-xs">
                <UserPlus className="h-4 w-4 mr-1" />
                Add
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="friends" className="flex-1 overflow-hidden m-2 mt-0">
              <FriendsList onSelectFriend={setSelectedFriend} selectedFriendId={selectedFriend?.id} />
            </TabsContent>
            
            <TabsContent value="requests" className="flex-1 overflow-hidden m-2 mt-0">
              <FriendRequestsPanel />
            </TabsContent>
            
            <TabsContent value="add" className="flex-1 overflow-hidden m-2 mt-0">
              <AddFriendCard />
            </TabsContent>
          </Tabs>
          
          <div className="p-3 border-t">
            <SafetyNote />
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-background/50">
          {selectedFriend ? (
            <>
              <div className="border-b bg-card/50 backdrop-blur-sm p-4 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-lg">{selectedFriend.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedFriend.id.toString().slice(0, 12)}...
                  </p>
                </div>
                <BlockUserButton userId={selectedFriend.id} />
              </div>
              <ConversationThread conversationPartner={selectedFriend.id} />
              <MessageComposer conversationPartner={selectedFriend.id} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <Card className="p-8 text-center max-w-md">
                <img
                  src="/assets/generated/chat-mascot.dim_512x512.png"
                  alt="Select a friend"
                  className="w-32 h-32 mx-auto mb-4 opacity-80"
                />
                <h3 className="text-xl font-semibold mb-2">Select a friend to start chatting</h3>
                <p className="text-muted-foreground">
                  Choose a friend from the list or add new friends to get started
                </p>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

