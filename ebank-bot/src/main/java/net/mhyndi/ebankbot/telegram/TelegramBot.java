package net.mhyndi.ebankbot.telegram;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import net.mhyndi.ebankbot.agents.EbankAIAgent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.content.Media;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.util.MimeTypeUtils;
import org.telegram.telegrambots.client.okhttp.OkHttpTelegramClient;
import org.telegram.telegrambots.longpolling.TelegramBotsLongPollingApplication;
import org.telegram.telegrambots.longpolling.util.LongPollingSingleThreadUpdateConsumer;
import org.telegram.telegrambots.meta.api.methods.ActionType;
import org.telegram.telegrambots.meta.api.methods.GetFile;
import org.telegram.telegrambots.meta.api.methods.send.SendChatAction;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.File;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.photo.PhotoSize;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import org.telegram.telegrambots.meta.generics.TelegramClient;

import java.util.ArrayList;
import java.util.List;

@Component
public class TelegramBot implements LongPollingSingleThreadUpdateConsumer {
    private static final Logger log = LoggerFactory.getLogger(TelegramBot.class);

    private final EbankAIAgent aiAgent;
    private final String telegramBotToken;
    private TelegramClient telegramClient;
    private TelegramBotsLongPollingApplication botsApplication;

    public TelegramBot(EbankAIAgent aiAgent,
                       @Value("${telegram.bot.token:}") String telegramBotToken) {
        this.aiAgent = aiAgent;
        this.telegramBotToken = telegramBotToken;
    }

    @PostConstruct
    public void registerTelegramBot() {
        if (telegramBotToken == null || telegramBotToken.isBlank()) {
            log.warn("Telegram bot token is not set (TELEGRAM_BOT_TOKEN). Skipping Telegram bot startup.");
            return;
        }
        try {
            this.telegramClient = new OkHttpTelegramClient(telegramBotToken);
            this.botsApplication = new TelegramBotsLongPollingApplication();
            this.botsApplication.registerBot(telegramBotToken, this);
            log.info("Telegram bot registered and listening for messages.");
        } catch (TelegramApiException e) {
            log.error("Failed to register Telegram bot", e);
        }
    }

    @PreDestroy
    public void shutdown() {
        if (botsApplication != null) {
            try {
                botsApplication.close();
            } catch (Exception e) {
                log.error("Error closing Telegram bot application", e);
            }
        }
    }

    @Override
    public void consume(Update telegramRequest) {
        try {
            if (!telegramRequest.hasMessage()) return;
            String messageText = telegramRequest.getMessage().getText();
            Long chatId = telegramRequest.getMessage().getChatId();
            List<PhotoSize> photos = telegramRequest.getMessage().getPhoto();
            List<Media> mediaList = new ArrayList<>();
            String caption = null;

            if (photos != null && !photos.isEmpty()) {
                caption = telegramRequest.getMessage().getCaption();
                if (caption == null) caption = "What do you see in this image?";

                PhotoSize highestResPhoto = photos.get(photos.size() - 1);
                String fileId = highestResPhoto.getFileId();
                GetFile getFile = GetFile.builder().fileId(fileId).build();
                File file = telegramClient.execute(getFile);
                String fileUrl = file.getFileUrl(telegramBotToken);
                mediaList.add(Media.builder()
                        .mimeType(MimeTypeUtils.IMAGE_JPEG)
                        .data(new UrlResource(fileUrl))
                        .build());
            }

            String query = messageText != null ? messageText : caption;
            if (query == null || query.isBlank()) return;

            UserMessage userMessage = UserMessage.builder()
                    .text(query)
                    .media(mediaList)
                    .build();

            sendTypingAction(chatId);
            String answer = aiAgent.chat(new Prompt(userMessage), "telegram-" + chatId);
            sendTextMessage(chatId, answer);
        } catch (Exception e) {
            log.error("Error processing Telegram update", e);
        }
    }

    private void sendTypingAction(Long chatId) {
        SendChatAction action = SendChatAction.builder()
                .chatId(chatId)
                .action(ActionType.TYPING.toString())
                .build();
        try {
            telegramClient.execute(action);
        } catch (TelegramApiException e) {
            log.debug("Could not send typing action", e);
        }
    }

    private void sendTextMessage(Long chatId, String text) {
        SendMessage message = SendMessage.builder()
                .chatId(chatId)
                .text(text)
                .build();
        try {
            telegramClient.execute(message);
        } catch (TelegramApiException e) {
            log.error("Failed to send Telegram message to chatId={}", chatId, e);
        }
    }
}
