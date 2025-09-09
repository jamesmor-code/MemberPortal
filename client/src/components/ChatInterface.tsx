import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Headphones, Send } from 'lucide-react';
import type { ChatMessage } from '@shared/schema';

interface ChatInterfaceProps {
  userId: string;
}

export default function ChatInterface({ userId }: ChatInterfaceProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
  });

  // WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'new_message') {
          queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setSocket(null);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, [queryClient]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          type: 'chat_message',
          userId,
          content: messageText,
        }));
      } else {
        throw new Error('WebSocket not connected');
      }
    },
    onSuccess: () => {
      setMessage('');
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (message.trim()) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateInput: string | Date | null) => {
    if (!dateInput) return 'Unknown time';
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-96 flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-muted/50 rounded-t-lg">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
            <Headphones className="text-primary-foreground h-4 w-4" />
          </div>
          <div>
            <h4 className="font-medium text-foreground">Support Team</h4>
            <p className="text-xs text-accent flex items-center">
              <span className="w-2 h-2 bg-accent rounded-full mr-1"></span>
              {socket?.readyState === WebSocket.OPEN ? 'Online' : 'Connecting...'}
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4" data-testid="chat-messages-container">
        {isLoading ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : messages.length > 0 ? (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                msg.isFromSupport ? '' : 'justify-end'
              }`}
            >
              {msg.isFromSupport ? (
                <>
                  <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <Headphones className="text-primary-foreground h-3 w-3" />
                  </div>
                  <div className="bg-muted p-3 rounded-lg rounded-tl-sm max-w-xs">
                    <p className="text-sm text-foreground" data-testid={`message-content-${msg.id}`}>
                      {msg.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-primary p-3 rounded-lg rounded-tr-sm max-w-xs">
                    <p className="text-sm text-primary-foreground" data-testid={`message-content-${msg.id}`}>
                      {msg.message}
                    </p>
                    <p className="text-xs text-primary-foreground/70 mt-1">
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                  <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-muted-foreground text-xs font-medium">You</span>
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-muted-foreground">
            <p>Start a conversation with our support team!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-border">
        <div className="flex space-x-3">
          <Input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sendMessageMutation.isPending || socket?.readyState !== WebSocket.OPEN}
            data-testid="input-chat-message"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || sendMessageMutation.isPending || socket?.readyState !== WebSocket.OPEN}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
