let model = null;

function setModel(newModel) {
    model = newModel;
}

function getModel() {
    return model;
}

module.exports = { setModel, getModel };
