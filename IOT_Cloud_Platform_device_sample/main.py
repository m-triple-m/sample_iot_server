import dht
import machine
import time
import network
from umqtt.simple import MQTTClient
import ujson

# --- CONFIGURATION ---
WIFI_SSID = "hood hogan"
WIFI_PASSWORD = "1qa2ws3ed4rf"
MQTT_BROKER = "10.87.236.140"  # e.g., "192.168.1.10"
CLIENT_ID = "ESP32_Sensor_Node"
TOPIC_TEMP = "sensors/temp"
TOPIC_HUM = "sensors/hum"

# Initialize DHT11 on GPIO5
sensor = dht.DHT11(machine.Pin(5))

def connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    if not wlan.isconnected():
        print('Connecting to WiFi...')
        wlan.connect(WIFI_SSID, WIFI_PASSWORD)
        while not wlan.isconnected():
            pass
    print('WiFi Connected:', wlan.ifconfig())

def connect_mqtt():
    client = MQTTClient(CLIENT_ID, MQTT_BROKER, port=1883)
    client.connect()
    print('Connected to MQTT Broker:', MQTT_BROKER)
    return client

# --- MAIN EXECUTION ---
connect_wifi()
mqtt_client = None

while True:
    try:
        # Reconnect MQTT if needed
        if mqtt_client is None:
            mqtt_client = connect_mqtt()

        sensor.measure()
        temp = sensor.temperature()
        hum = sensor.humidity()
        
        # Create JSON payload for the dashboard
        payload = ujson.dumps({
            "temperature": temp,
            "humidity": hum,
            "clientId": CLIENT_ID,
            "timestamp": time.time()
        })
        
        # Publish to individual topics for legacy compatibility
        mqtt_client.publish(TOPIC_TEMP, str(temp))
        mqtt_client.publish(TOPIC_HUM, str(hum))
        
        # Also publish the full JSON to a general sensor topic
        mqtt_client.publish("sensors/data", payload)

        print("Published:", payload)
        
    except Exception as e:
        print("Error:", e)
        mqtt_client = None # Force reconnection on next loop
        
    time.sleep(5) # Delay between reads