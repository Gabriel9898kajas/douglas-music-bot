
const {
  Client,
  GatewayIntentBits
} = require("discord.js");

const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  entersState,
  VoiceConnectionStatus
} = require("@discordjs/voice");

const path = require("path");
const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const player = createAudioPlayer();

client.once("ready", () => {
  console.log(`Bot conectado: ${client.user.tag}`);
});

client.on("messageCreate", async message => {
  if (message.author.bot) return;

  if (message.content.startsWith("!Play")) {
    const channel = message.member?.voice?.channel;

    if (!channel) {
      return message.reply("Entre em um canal de voz primeiro!");
    }

    const file = path.join(__dirname, "music", "track.mp3");

    if (!fs.existsSync(file)) {
      return message.reply("Arquivo de música não encontrado.");
    }

    try {
      const connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: message.guild.id,
        adapterCreator: message.guild.voiceAdapterCreator
      });

      await entersState(
        connection,
        VoiceConnectionStatus.Ready,
        30000
      );

      connection.subscribe(player);

      const resource = createAudioResource(file);
      player.play(resource);

      message.reply("🎵 Música iniciada!");
    } catch (error) {
      console.error(error);
      message.reply("Não consegui entrar no canal de voz.");
    }
  }

  if (message.content === "!Stop") {
    player.stop();
    message.reply("⏹️ Reprodução parada.");
  }
});

client.login(process.env.DISCORD_TOKEN);
    
