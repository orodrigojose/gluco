#!/usr/bin/env bash

set -e

docker exec gluco_kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic analysis.requested \
  --partitions 3 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092

docker exec gluco_kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic analysis.completed \
  --partitions 3 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092

docker exec gluco_kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic notification.telegram.requested \
  --partitions 3 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092

docker exec gluco_kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic notification.whatsapp.requested \
  --partitions 3 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092

docker exec gluco_kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic notification.discord.requested \
  --partitions 3 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092