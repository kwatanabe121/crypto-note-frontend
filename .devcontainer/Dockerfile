FROM node:26-trixie

ARG PNPM_VERSION="12.4"
ARG USERNAME="node"

RUN apt-get update && apt-get install -y sudo
RUN npm install -g pnpm@${PNPM_VERSION}

# user
RUN echo ${USERNAME} ALL=\(root\) NOPASSWD:ALL > /etc/sudoers.d/${USERNAME} \
    && chmod 0440 /etc/sudoers.d/${USERNAME}
USER ${USERNAME}

WORKDIR /workspace
